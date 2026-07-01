export interface Skill {
  name: string;
  proficiency: string;
  duration_months: number;
}

export interface CareerHistory {
  company: string;
  title: string;
  duration_months: number;
  description: string;
}

export interface CandidateMetrics {
  skills: number;
  career: number;
  experience: number;
  location: number;
  education: number;
}

export interface Candidate {
  candidate_id: string;
  rank: number;
  score: number;
  name: string;
  headline: string;
  summary: string;
  location: string;
  years_of_experience: number;
  current_title: string;
  current_company: string;
  metrics: CandidateMetrics;
  reasoning: string;
  strengths: string[];
  red_flags: string[];
  career_history: CareerHistory[];
  skills_list: Skill[];
}
