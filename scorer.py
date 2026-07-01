import numpy as np
from datetime import date
from constants import * # ─── Core Rule Scores ─────────────────────────────────────────────────────
def _skills_score(c):
    skills = c.get('skills', [])
    if not skills: return 0.0
    
    score = 0.0
    prof_weights = {'expert': 1.0, 'advanced': 0.75, 'intermediate': 0.5, 'beginner': 0.2}
    
    for s in skills:
        name = s.get('name', '').lower()
        prof = s.get('proficiency', 'intermediate').lower()
        end_boost = min(s.get('endorsements', 0) / 50.0, 0.3)
        dur_boost = min(s.get('duration_months', 0) / 24.0, 0.2)
        
        base = prof_weights.get(prof, 0.5) + end_boost + dur_boost
        
        if name in HARD_REQUIRED_SKILLS:
            score += base * 2.0
        else:
            score += base
            
        if any(d in name for d in DISQUALIFYING_DOMAINS):
            score -= 0.3
            
    return max(0.0, min(score / 10.0, 1.0))

def _career_title_score(c):
    history = c.get('career_history', [])
    if not history: return 0.2
    
    eng_months = 0
    total_months = 0
    prod_bonus = 0.0
    all_consulting = True
    
    for i, r in enumerate(history):
        title = r.get('title', '').lower()
        desc = r.get('description', '').lower()
        co = r.get('company', '').lower()
        dur = r.get('duration_months', 0)
        
        total_months += dur
        if any(k in title for k in ENGINEERING_TITLE_KEYWORDS):
            eng_months += dur
            
        if i < 3 and any(p in desc for p in PRODUCTION_SIGNALS):
            prod_bonus += 0.05
            
        if not any(cf in co for cf in CONSULTING_FIRMS):
            all_consulting = False

    ratio = (eng_months / total_months) if total_months > 0 else 0
    
    curr_title = c.get('profile', {}).get('current_title', '').lower()
    if any(dt in curr_title for dt in DISQUALIFYING_TITLES):
        ratio *= 0.7
        
    score = ratio + min(prod_bonus, 0.2)
    if all_consulting and history:
        score -= 0.3
        
    avg_tenure = total_months / len(history) if history else 0
    if avg_tenure < 18:
        score *= 0.8
        
    return max(0.0, min(score, 1.0))

def _experience_score(c):
    yoe = c.get('profile', {}).get('years_of_experience', 0)
    score = 0.4
    if 5 <= yoe <= 9: score = 1.0
    elif yoe in (4, 10, 11): score = 0.8
    elif yoe in (3, 12, 13): score = 0.6
    
    tech_industries = {'tech', 'saas', 'ai', 'product', 'software', 'internet'}
    tech_months = sum(r.get('duration_months', 0) for r in c.get('career_history', []) if any(t in r.get('industry', '').lower() for t in tech_industries))
    
    bonus = min((tech_months / 12) * 0.05, 0.2)
    return max(0.0, min(score + bonus, 1.0))

def _location_availability_score(c):
    prof = c.get('profile', {})
    sig = c.get('redrob_signals', {})
    loc = prof.get('location', '').lower()
    
    if any(v in loc for v in VALID_LOCATIONS): loc_score = 1.0
    elif 'india' in loc and sig.get('willing_to_relocate'): loc_score = 0.8
    else: loc_score = 0.4
    
    np_days = sig.get('notice_period_days', 30)
    if np_days <= 30: np_score = 1.0
    elif np_days <= 60: np_score = 0.75
    elif np_days <= 90: np_score = 0.5
    else: np_score = 0.3
    
    # FIX: Corrected schema field name
    wm = sig.get('preferred_work_mode', 'flexible').lower()
    if wm in ('onsite', 'hybrid', 'office'): wm_score = 1.0
    elif wm == 'flexible': wm_score = 0.8
    else: wm_score = 0.4
    
    return (0.5 * loc_score) + (0.3 * np_score) + (0.2 * wm_score)

def _education_score(c):
    edu = c.get('education', [])
    if not edu: return 0.4
    
    best_score = 0.0
    tech_fields = {'cs', 'computer science', 'ml', 'machine learning', 'ai', 'artificial intelligence', 'statistics', 'software'}
    
    for e in edu:
        tier = e.get('tier', 'unknown').lower()
        ts = {'tier_1': 1.0, 'tier_2': 0.8, 'tier_3': 0.6, 'tier_4': 0.4}.get(tier, 0.5)
        if any(tf in e.get('field_of_study', '').lower() for tf in tech_fields):
            ts += 0.1
        best_score = max(best_score, ts)
        
    return min(best_score, 1.0)

# ─── New Behavioral Engine ────────────────────────────────────────────────
def compute_behavioral_score(c):
    sig = c.get('redrob_signals', {})
    
    # 1. Availability (40%)
    otw = 1.0 if sig.get('open_to_work_flag', True) else 0.0
    try:
        last = date.fromisoformat(sig.get('last_active_date', '2020-01-01'))
        days = (date(2026, 6, 1) - last).days
    except: days = 999
    
    if days <= 14: act = 1.0
    elif days <= 30: act = 0.8
    elif days <= 90: act = 0.55
    elif days <= 180: act = 0.25
    else: act = 0.05
    avail = (0.5 * otw) + (0.5 * act)
    
    # 2. Responsiveness (30%)
    rr = sig.get('recruiter_response_rate', 0.5)
    rt = sig.get('avg_response_time_hours', 24)
    if rt <= 4: rt_score = 1.0
    elif rt <= 24: rt_score = 0.7
    elif rt <= 72: rt_score = 0.3
    else: rt_score = 0.0
    resp = (0.6 * rr) + (0.4 * rt_score)
    
    # 3. Recruiter Interest (20%)
    saves = min(sig.get('saved_by_recruiters_30d', 0) / 10.0, 1.0)
    search = min(sig.get('search_appearance_30d', 0) / 50.0, 1.0)
    interest = (0.5 * saves) + (0.5 * search)
    
    # 4. Reliability (10%)
    icr = sig.get('interview_completion_rate', 0.8)
    oar = sig.get('offer_acceptance_rate', -1)
    
    # FIX: Corrected schema field names for verification
    ver = 1.0 if sig.get('verified_email') and sig.get('verified_phone') else 0.5
    
    rel_sum, rel_count = icr + ver, 2
    if oar != -1:
        rel_sum += oar
        rel_count += 1
    reliab = rel_sum / rel_count
    
    return (0.4 * avail) + (0.3 * resp) + (0.2 * interest) + (0.1 * reliab)

# ─── Post-Fusion Adjustments ──────────────────────────────────────────────
def keyword_stuffer_penalty(c):
    curr_title = c.get('profile', {}).get('current_title', '').lower()
    skills = [s.get('name', '').lower() for s in c.get('skills', [])]
    
    if any(dt in curr_title for dt in DISQUALIFYING_TITLES):
        if sum(1 for s in skills if s in HARD_REQUIRED_SKILLS) >= 5: return 0.05
        
    ai_skills = [s for s in skills if any(k in s for k in {'ai', 'machine learning', 'deep learning', 'nlp', 'llm', 'embedding', 'vector'})]
    if len(ai_skills) >= 5:
        all_desc = " ".join(r.get('description', '').lower() for r in c.get('career_history', []))
        if not any(ai_skill in all_desc for ai_skill in ai_skills): return 0.15
            
    expert_ai = [s for s in c.get('skills', []) if s.get('proficiency') in ('expert', 'advanced') and s.get('name', '').lower() in ai_skills]
    if len(expert_ai) >= 4:
        avg_end = sum(s.get('endorsements', 0) for s in expert_ai) / len(expert_ai)
        if avg_end < 2: return 0.40
        
    return 1.0

def production_deployment_score(c):
    roles = c.get('career_history', [])[:3]
    if not roles: return 0.0
    
    tech_inds = {'tech', 'saas', 'product', 'ai', 'software', 'internet'}
    size_bonus_sizes = {'11-50', '51-200', '201-500'}
    scores = []
    
    for r in roles:
        rs = 0.0
        desc = r.get('description', '').lower()
        emp = str(r.get('company_size', ''))
        
        rs += min(sum(1 for p in PRODUCTION_SIGNALS if p in desc) * 0.1, 0.4)
        if any(k in r.get('title', '').lower() for k in ENGINEERING_TITLE_KEYWORDS): rs += 0.3
        if any(t in r.get('industry', '').lower() for t in tech_inds): rs += 0.2
        
        # FIX: String check for company size
        if emp in size_bonus_sizes: rs += 0.1
        
        scores.append(min(rs, 1.0))
        
    return sum(scores) / len(scores)

def research_production_balance(c):
    res_hits, prod_hits = 0, 0
    for r in c.get('career_history', []):
        text = r.get('title', '').lower() + " " + r.get('description', '').lower()
        res_hits += sum(1 for k in RESEARCH_ONLY_SIGNALS if k in text)
        prod_hits += sum(1 for k in PRODUCTION_SIGNALS if k in text)
        
    if res_hits >= 3 and prod_hits == 0: return -0.15
    if res_hits >= 2 and prod_hits >= 2: return 0.05
    return 0.0

# ─── Unified Score Return ─────────────────────────────────────────────────
def score_candidate(candidate: dict) -> dict:
    s1, s2, s3, s4, s5 = _skills_score(candidate), _career_title_score(candidate), _experience_score(candidate), _location_availability_score(candidate), _education_score(candidate)
    
    # FIX: Removed s3 (experience) double-weighting. It's now handled entirely as a percentile feature in rank.py.
    rule_score_base = (0.35 * s1) + (0.30 * s2) + (0.20 * s4) + (0.15 * s5)
    beh_score = compute_behavioral_score(candidate)
    
    prod_score = production_deployment_score(candidate)
    res_bal = research_production_balance(candidate)
    stuffer_pen = keyword_stuffer_penalty(candidate)
    
    final_rule = (rule_score_base + prod_score + res_bal) * stuffer_pen
    final_rule = max(0.0, min(final_rule, 1.0))
    
    return {
        'skills_score': s1, 'career_score': s2, 'experience_score': s3, 'location_score': s4, 'education_score': s5, 
        'behavioral_multiplier': beh_score,
        'behavior_score': beh_score,
        'rule_score': final_rule,
        'production_score': prod_score,
        'research_balance': res_bal,
        'keyword_penalty': stuffer_pen
    }