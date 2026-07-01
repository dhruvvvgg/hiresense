import csv
import json
import os
from scorer import score_candidate
from constants import HARD_REQUIRED_SKILLS, VALID_LOCATIONS, CONSULTING_FIRMS, DISQUALIFYING_TITLES

def is_honeypot(c: dict) -> bool:
    yoe_months = c['profile']['years_of_experience'] * 12
    actual = sum(r.get('duration_months', 0) for r in c.get('career_history', []))
    if yoe_months > actual + 36: return True
    suspicious = sum(1 for s in c.get('skills', []) if s.get('proficiency') in ('expert', 'advanced') and s.get('duration_months', 1) == 0)
    return suspicious >= 3

def generate_data():
    print("Loading team_submission.csv...")
    top_candidates = {}
    with open('team_submission.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            cid = row['candidate_id']
            top_candidates[cid] = {
                'rank': int(row['rank']),
                'score': float(row['score']),
                'reasoning': row['reasoning']
            }

    print(f"Loaded {len(top_candidates)} IDs from CSV. Scanning candidates.jsonl...")
    found_profiles = {}
    with open('candidates.jsonl', 'r', encoding='utf-8') as f:
        for line in f:
            if not line.strip():
                continue
            c = json.loads(line)
            cid = c['candidate_id']
            if cid in top_candidates:
                found_profiles[cid] = c
                if len(found_profiles) == len(top_candidates):
                    break

    print(f"Found {len(found_profiles)} profiles in candidates.jsonl. Compiling frontend data...")
    compiled_data = []

    for cid, submission_info in sorted(top_candidates.items(), key=lambda x: x[1]['rank']):
        c = found_profiles.get(cid)
        if not c:
            print(f"WARNING: Candidate {cid} not found in candidates.jsonl! Generating fallback mock details...")
            # Fallback mock for safety
            c = {
                'candidate_id': cid,
                'profile': {
                    'anonymized_name': f"Candidate {cid[-5:]}",
                    'headline': "AI Platform Engineer",
                    'summary': "Experience in shipping scale systems.",
                    'location': "Bengaluru",
                    'country': "India",
                    'years_of_experience': 6.0,
                    'current_title': "ML Engineer",
                    'current_company': "TechCorp"
                },
                'career_history': [],
                'education': [],
                'skills': []
            }
        
        prof = c.get('profile', {})
        sig = c.get('redrob_signals', {})
        
        # Calculate subscores
        subscores = score_candidate(c)
        
        # Extract strengths & red flags
        strengths = []
        red_flags = []
        
        # 1. Experience & Stability Strengths
        yoe = prof.get('years_of_experience', 0)
        strengths.append(f"{yoe} years of professional engineering experience.")
        
        history = c.get('career_history', [])
        if history:
            total_months = sum(r.get('duration_months', 0) for r in history)
            avg_tenure = total_months / len(history) if history else 0
            if avg_tenure >= 24:
                strengths.append(f"Strong career stability with an average tenure of {avg_tenure/12:.1f} years per role.")
            elif avg_tenure < 15:
                red_flags.append(f"Frequent role transitions (average job tenure of {avg_tenure/12:.1f} years).")
                
            first_company = history[0].get('company', '')
            if first_company and not any(cf in first_company.lower() for cf in CONSULTING_FIRMS):
                strengths.append(f"Valuable product development experience at {first_company}.")
        
        # 2. Skill Strengths
        skills = c.get('skills', [])
        matching_skills = [s.get('name') for s in skills if s.get('name', '').lower() in HARD_REQUIRED_SKILLS]
        if matching_skills:
            top_skills_str = ", ".join(matching_skills[:4])
            strengths.append(f"Demonstrated competence in core stack: {top_skills_str}.")
            
        expert_skills = [s.get('name') for s in skills if s.get('proficiency') in ('expert', 'advanced')]
        if len(expert_skills) >= 3:
            strengths.append(f"Advanced proficiency in {', '.join(expert_skills[:3])}.")

        # 3. Location Red Flags
        loc = prof.get('location', '').lower()
        if loc and not any(v in loc for v in VALID_LOCATIONS):
            red_flags.append(f"Location mismatch: Candidate is based in {prof.get('location')}. Target hubs are Bangalore, Pune, Noida, Gurgaon, Hyderabad, Mumbai.")
        
        # 4. Notice Period Red Flags
        notice_days = sig.get('notice_period_days', 30)
        if isinstance(notice_days, (int, float)) and notice_days > 60:
            red_flags.append(f"Extended onboarding timeline: notice period is {notice_days} days.")
            
        # 5. Consulting-heavy check
        all_consulting = True
        has_history = len(history) > 0
        for r in history:
            co = r.get('company', '').lower()
            if not any(cf in co for cf in CONSULTING_FIRMS):
                all_consulting = False
        if has_history and all_consulting:
            red_flags.append("Consulting concentration: Career history is primarily within outsourcing/consulting agencies.")
            
        # 6. Honeypot check
        if is_honeypot(c):
            red_flags.append("Timeline inflation warning: Discrepancy between stated years of experience and actual tenure.")

        # 7. Disqualifying Title check
        curr_title = prof.get('current_title', '')
        if any(dt in curr_title.lower() for dt in DISQUALIFYING_TITLES):
            red_flags.append(f"Non-engineering title: Currently holds a {curr_title} role, which may limit coding contributions.")

        # Fallback if list is empty
        if not strengths:
            strengths.append("Possesses required foundational software engineering credentials.")
        if not red_flags:
            red_flags.append("No critical timeline, location, or experience anomalies detected.")

        # Structure candidate object
        candidate_entry = {
            'candidate_id': cid,
            'rank': submission_info['rank'],
            'score': round(submission_info['score'] * 100, 1), # Scale to 0-100
            'name': prof.get('anonymized_name', f"Candidate {cid[-5:]}"),
            'headline': prof.get('headline', 'AI / NLP Engineer'),
            'summary': prof.get('summary', 'Senior technology professional.'),
            'location': prof.get('location', 'India'),
            'years_of_experience': yoe,
            'current_title': prof.get('current_title', 'Engineer'),
            'current_company': prof.get('current_company', 'N/A'),
            'metrics': {
                'skills': round(subscores['skills_score'] * 100),
                'career': round(subscores['career_score'] * 100),
                'experience': round(subscores['experience_score'] * 100),
                'location': round(subscores['location_score'] * 100),
                'education': round(subscores['education_score'] * 100)
            },
            'reasoning': submission_info['reasoning'],
            'strengths': strengths,
            'red_flags': red_flags,
            'career_history': [{
                'company': r.get('company', 'Unknown'),
                'title': r.get('title', 'Engineer'),
                'duration_months': r.get('duration_months', 0),
                'description': r.get('description', '')
            } for r in history],
            'skills_list': [{
                'name': s.get('name', ''),
                'proficiency': s.get('proficiency', 'intermediate'),
                'duration_months': s.get('duration_months', 0)
            } for s in skills]
        }
        
        compiled_data.append(candidate_entry)

    out_file = 'candidates_data.json'
    with open(out_file, 'w', encoding='utf-8') as f:
        json.dump(compiled_data, f, indent=2)
        
    print(f"Successfully generated {out_file} with {len(compiled_data)} entries!")

if __name__ == '__main__':
    generate_data()
