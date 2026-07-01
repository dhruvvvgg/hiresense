from datetime import datetime, date

def is_honeypot(candidate: dict) -> bool:
    checks = [
        _timeline_impossible(candidate),
        _skill_proficiency_mismatch(candidate),
        _experience_vs_graduation(candidate),
        _overlapping_fulltime_roles(candidate),
    ]
    return any(checks)

def _timeline_impossible(candidate: dict) -> bool:
    stated_yoe_months = candidate['profile'].get('years_of_experience', 0) * 12
    actual_months = sum(r.get('duration_months', 0) for r in candidate.get('career_history', []))
    if stated_yoe_months > actual_months + 36: return True
    return False

def _skill_proficiency_mismatch(candidate: dict) -> bool:
    suspicious = sum(1 for skill in candidate.get('skills', []) if skill.get('proficiency') in ('expert', 'advanced') and skill.get('duration_months', 1) == 0)
    return suspicious >= 3

def _experience_vs_graduation(candidate: dict) -> bool:
    yoe = candidate['profile'].get('years_of_experience', 0)
    edu = candidate.get('education', [])
    if not edu: return False
    earliest_grad = min((e.get('end_year', 9999) for e in edu), default=9999)
    if earliest_grad == 9999: return False
    if yoe > (2026 - earliest_grad) + 2: return True
    return False

def _overlapping_fulltime_roles(candidate: dict) -> bool:
    roles = []
    for r in candidate.get('career_history', []):
        try:
            start = date.fromisoformat(r['start_date'])
            end = date.fromisoformat(r['end_date']) if r.get('end_date') else date(2026, 6, 1)
            roles.append((start, end))
        except Exception: continue
    roles.sort()
    for i in range(len(roles) - 1):
        _, end_a = roles[i]
        start_b, _ = roles[i + 1]
        overlap_months = (end_a.year - start_b.year) * 12 + (end_a.month - start_b.month)
        if overlap_months > 6: return True
    return False
