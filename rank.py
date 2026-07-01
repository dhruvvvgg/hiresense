import argparse, gzip, json, csv, os
from datetime import date
from scipy.stats import rankdata
from sentence_transformers import SentenceTransformer
from constants import * # FIX: Import full 4-check honeypot filter, use inline as absolute last resort
try:
    from honeypot_filter import is_honeypot
except ImportError:
    def is_honeypot(c: dict) -> bool:
        yoe_months = c['profile']['years_of_experience'] * 12
        actual = sum(r.get('duration_months', 0) for r in c.get('career_history', []))
        if yoe_months > actual + 36: return True
        suspicious = sum(1 for s in c.get('skills', []) if s.get('proficiency') in ('expert', 'advanced') and s.get('duration_months', 1) == 0)
        return suspicious >= 3
        
def build_candidate_text(c: dict) -> str:
    parts = [c['profile'].get('headline', ''), c['profile'].get('summary', '')]
    for r in c.get('career_history', [])[:2]: parts.append(f"{r.get('title','')} {r.get('description','')}")
    for s in c.get('skills', [])[:15]: parts.append(s['name'])
    return ' '.join(filter(None, parts))[:2000]

def llm_composite(llm_data):
    return (
        0.40 * llm_data.get('trajectory_score', llm_data.get('llm_score', 0.5)) +
        0.30 * llm_data.get('product_company_score', 0.5) +
        0.20 * llm_data.get('career_progression_score', 0.5) +
        0.10 * llm_data.get('skill_coherence_score', 0.5)
    )

try:
    from scorer import score_candidate
    HAS_SCORER = True
except ImportError:
    HAS_SCORER = False

def get_fallback_score(c: dict, sem_score: float) -> float:
    return (0.4 * sem_score) + 0.3 if not any(dt in c['profile'].get('current_title', '').lower() for dt in DISQUALIFYING_TITLES) else 0.05

def get_reasoning(cid: str, c: dict, llm_cache: dict, rank_pos: int) -> str:
    # 1. Use pre-computed LLM reasoning if available (Top 500)
    if cid in llm_cache and llm_cache[cid].get('reasoning'): 
        return llm_cache[cid]['reasoning']
    
    # 2. Rich Offline Fallback (For the rest)
    prof = c.get('profile', {})
    sig = c.get('redrob_signals', {})
    
    title = prof.get('current_title', 'Engineer')
    yoe = prof.get('years_of_experience', 0)
    
    career = c.get('career_history', [])
    comp = career[0].get('company', 'their current company') if career else 'their current company'
    
    skills = [s['name'] for s in c.get('skills', [])]
    top_skills = [s for s in skills if s.lower() in HARD_REQUIRED_SKILLS][:3]
    if not top_skills: top_skills = skills[:3]
    skills_str = f"expertise in {', '.join(top_skills)}" if top_skills else "relevant engineering skills"
    
    # Dynamically build a list of specific concerns
    concerns = []
    loc = prof.get('location', '').lower()
    if loc and not any(v in loc for v in VALID_LOCATIONS):
        concerns.append(f"Location ({loc.title()})")
        
    try:
        last = date.fromisoformat(sig.get('last_active_date', '2020-01-01'))
        days = (date(2026, 6, 1) - last).days
        if days > 90: concerns.append(f"Inactive for {days} days")
    except: pass

    notice = sig.get('notice_period_days', 30)
    if isinstance(notice, (int, float)) and notice > 60:
        concerns.append(f"{notice}d notice period")
        
    rr = sig.get('recruiter_response_rate', 0.5)
    if rr < 0.3:
        concerns.append(f"low response rate ({rr:.0%})")
        
    concern_str = f" Note: {', '.join(concerns)}." if concerns else ""
    
    base = f"{title} at {comp} with {yoe} years of experience and {skills_str}."
    
    if rank_pos <= 10: return f"Exceptional fit: {base}{concern_str}"
    elif rank_pos <= 50: return f"Strong candidate: {base}{concern_str}"
    else: return f"Potential match but note gaps: {base}{concern_str}"

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--candidates', default='candidates.jsonl')
    parser.add_argument('--out', default='submission.csv')
    args = parser.parse_args()

    features_cache, llm_cache = {}, {}
    if os.path.exists('cache/stage1_scores.json'):
        with open('cache/stage1_scores.json') as f: features_cache = json.load(f)
    if os.path.exists('cache/llm_scores.json'):
        with open('cache/llm_scores.json') as f: llm_cache = json.load(f)

    llm_comps, llm_cids = [], []
    for cid, data in llm_cache.items():
        llm_comps.append(llm_composite(data))
        llm_cids.append(cid)
    
    llm_pct_map = {}
    if llm_comps:
        llm_pcts = rankdata(llm_comps) / len(llm_comps)
        llm_pct_map = dict(zip(llm_cids, llm_pcts))

    print("Loading candidates...")
    candidates = {}
    opener = gzip.open if args.candidates.endswith('.gz') else open
    with opener(args.candidates, 'rt', encoding='utf-8') as f:
        for line in f:
            if line.strip():
                c = json.loads(line)
                candidates[c['candidate_id']] = c

    scores = {}
    if features_cache:
        print("Using pre-computed feature fusion...")
        for cid, c in candidates.items():
            feat = features_cache.get(cid, {})
            if feat.get('honeypot', False) or is_honeypot(c):
                scores[cid] = -999.0 
                continue
                
            fused = (
                0.22 * feat.get('semantic_score_pct', 0.0) +
                0.18 * feat.get('rule_score_pct', 0.0) +
                0.24 * feat.get('behavior_score_pct', 0.0) +
                0.16 * feat.get('experience_score_pct', 0.0) +
                0.20 * llm_pct_map.get(cid, 0.0)
            )
            
            fused += feat.get('production_score', 0.0)
            fused += feat.get('research_balance', 0.0)
            fused *= feat.get('keyword_penalty', 1.0)
            scores[cid] = fused
    else:
        print("Cache miss — local evaluation...")
        model = SentenceTransformer(LOCAL_MODEL_PATH)
        jd_emb = model.encode([JD_TEXT], normalize_embeddings=True)
        texts = [build_candidate_text(c) for c in candidates.values()]
        cids = list(candidates.keys())
        embs = model.encode(texts, batch_size=256, normalize_embeddings=True)
        sem_scores = (embs @ jd_emb.T).squeeze()

        for i, cid in enumerate(cids):
            c = candidates[cid]
            if is_honeypot(c):
                scores[cid] = -999.0
                continue
            
            sem = float(sem_scores[i]) if len(cids) > 1 else float(sem_scores)
            if HAS_SCORER:
                feat = score_candidate(c)
                fused = (0.22*sem) + (0.18*feat.get('rule_score',0)) + (0.24*feat.get('behavior_score',0)) + (0.16*feat.get('experience_score',0))
                fused += feat.get('production_score', 0.0)
                fused += feat.get('research_balance', 0.0)
                fused *= feat.get('keyword_penalty', 1.0)
                scores[cid] = fused
            else:
                scores[cid] = get_fallback_score(c, sem)

    # FIX: Filter out honeypots (-999.0) before taking the top 100 to prevent normalization bug
    ranked = sorted([(cid, s) for cid, s in scores.items() if s > -999.0], key=lambda x: (-x[1], x[0]))[:100]
    
    if ranked:
        max_s, min_s = ranked[0][1], ranked[-1][1]
        rng = max_s - min_s if max_s != min_s else 1.0 
        ranked = [(cid, (s - min_s) / rng) for cid, s in ranked]

    print(f"Writing {args.out}...")
    with open(args.out, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(['candidate_id', 'rank', 'score', 'reasoning'])
        for rank_pos, (cid, score) in enumerate(ranked, 1):
            writer.writerow([cid, rank_pos, round(score, 6), get_reasoning(cid, candidates[cid], llm_cache, rank_pos)])
    print("Done.")

if __name__ == '__main__':
    main()