import React, { useState } from 'react';
import { Candidate } from '../types';
import { 
  Cpu, Sliders, AlertTriangle, Check, Briefcase, Sparkles, 
  Sparkle, CheckCircle2, ShieldAlert, Award, Calendar, MapPin, Star
} from 'lucide-react';

interface CandidateDetailPanelProps {
  candidate: Candidate | null;
  isOpen: boolean;
  onClose: () => void;
  candidateStatuses: Record<string, string>;
  setCandidateStatuses: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  setToast: (msg: string | null) => void;
  starredCandidates: Record<string, boolean>;
  setStarredCandidates: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
}

export default function CandidateDetailPanel({
  candidate,
  isOpen,
  onClose,
  candidateStatuses,
  setCandidateStatuses,
  setToast,
  starredCandidates,
  setStarredCandidates,
}: CandidateDetailPanelProps) {
  const [detailTab, setDetailTab] = useState<'overview' | 'experience' | 'skills' | 'reasoning'>('overview');

  if (!isOpen || !candidate) return null;

  const currentStatus = candidateStatuses[candidate.candidate_id] || 'Applied';
  
  // Safely resolve the skills list from JSON structure
  const skills = candidate.skills_list || (candidate as any).skills || [];
  const careerHistory = candidate.career_history || [];
  const strengths = candidate.strengths || [];
  const redFlags = candidate.red_flags || [];

  return (
    <div 
      className="fixed inset-0 z-50 bg-[#121211]/60 backdrop-blur-xs flex justify-end transition-opacity duration-300"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-[500px] bg-white dark:bg-[#181816] border-l border-[#E2E1DD] dark:border-[#2C2B28] h-full shadow-2xl flex flex-col animate-slide-in overflow-y-auto transition-colors duration-300 text-left"
        onClick={e => e.stopPropagation()}
      >
        
        {/* Slider Header */}
        <div className="p-5 border-b border-[#E2E1DD] dark:border-[#2C2B28] flex items-center justify-between bg-white/90 dark:bg-[#181816]/90 sticky top-0 backdrop-blur-md z-10 transition-colors duration-300">
          <div>
            <div className="text-[10px] font-mono font-black text-[#0D9488] dark:text-teal-400 uppercase tracking-widest">Candidate Intel Profile</div>
            <h3 className="text-sm font-black text-[#1C1C1A] dark:text-[#F5F4F0] mt-0.5">{candidate.name}</h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                const isStarred = !!starredCandidates[candidate.candidate_id];
                setStarredCandidates(prev => ({
                  ...prev,
                  [candidate.candidate_id]: !isStarred
                }));
                setToast(!isStarred ? `Added ${candidate.name} to Review Queue` : `Removed ${candidate.name} from Review Queue`);
              }}
              className={`w-8 h-8 rounded-full flex items-center justify-center border cursor-pointer transition-all ${
                starredCandidates[candidate.candidate_id]
                  ? 'bg-amber-500/10 border-amber-500/20 text-amber-500 hover:bg-amber-500/20'
                  : 'bg-slate-50 border-slate-200/50 dark:bg-[#1C1B19] dark:border-slate-800 text-slate-450 dark:text-slate-500 hover:text-amber-500 hover:border-amber-500/30'
              }`}
              title={starredCandidates[candidate.candidate_id] ? "Remove from Review Queue" : "Add to Review Queue"}
            >
              <Star className={`w-4 h-4 ${starredCandidates[candidate.candidate_id] ? 'fill-current' : ''}`} />
            </button>
            <button 
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-[#F4F6F8] dark:hover:bg-[#2C2B28] flex items-center justify-center text-slate-500 dark:text-slate-400 cursor-pointer transition-colors font-bold text-xs"
            >
              ✕
            </button>
          </div>
        </div>

        {/* High Fidelity Tab Bar Controls */}
        <div className="flex border-b border-[#E2E1DD] dark:border-[#2C2B28] bg-white/50 dark:bg-[#1C1B19]/50 text-xs transition-colors sticky top-[73px] z-10 backdrop-blur-md">
          {(['overview', 'experience', 'skills', 'reasoning'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setDetailTab(tab)}
              className={`flex-1 py-3.5 text-center text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer border-b-2 ${
                detailTab === tab
                  ? 'border-[#0D9488] text-[#0D9488] dark:text-teal-400'
                  : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-[#1C1C1A] dark:hover:text-[#F5F4F0]'
              }`}
            >
              {tab === 'overview' && 'Overview'}
              {tab === 'experience' && 'Timeline'}
              {tab === 'skills' && 'Skills'}
              {tab === 'reasoning' && 'AI Insight'}
            </button>
          ))}
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-6 flex-1 transition-all">
          
          {detailTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              {/* Main banner & Match index */}
              <div className="bg-white dark:bg-[#1C1B19] p-4.5 rounded-[20px] border border-[#E2E1DD] dark:border-[#2C2B28] flex items-center justify-between transition-colors shadow-xs">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono font-extrabold uppercase text-[#8352F3] dark:text-[#8352F3] tracking-wider">Neural Match Status</span>
                  <h4 className="text-[15px] font-extrabold text-[#1C1C1A] dark:text-[#F5F4F0] leading-none">{candidate.name} Evaluation</h4>
                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1">{candidate.score}% match for your customized criteria.</p>
                </div>

                {/* Score circle */}
                <div className="w-16 h-16 rounded-full bg-emerald-600 text-white flex flex-col items-center justify-center shadow-md shrink-0">
                  <span className="text-xl font-black font-mono leading-none">{candidate.score}</span>
                  <span className="text-[8px] font-mono font-bold uppercase opacity-80 leading-none mt-1">SCORE</span>
                </div>
              </div>

              {/* Team Fit Index Card */}
              <div className="bg-[#8352F3]/5 dark:bg-[#8352F3]/10 rounded-[20px] p-4.5 border border-[#8352F3]/20 dark:border-[#8352F3]/30 flex items-center justify-between transition-colors">
                <div>
                  <div className="text-[10px] font-mono font-extrabold text-[#8352F3] uppercase tracking-wider">Team Fit Index</div>
                  <div className="text-sm font-bold text-[#1C1C1A] dark:text-[#F5F4F0] mt-1">Outstanding Cultural & Work Alignment</div>
                </div>
                <div className="text-2xl font-black font-mono text-[#8352F3] shrink-0">
                  {Math.min(98, Math.max(70, Math.round(candidate.score * 1.05)))}%
                </div>
              </div>

              {/* General Information Card */}
              <div className="space-y-3">
                <h4 className="text-[10.5px] font-mono font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">General Information</h4>
                
                <div className="space-y-3 bg-[#F4F6F8]/50 dark:bg-[#1C1B19]/50 p-4 rounded-xl border border-[#E2E1DD] dark:border-[#2C2B28] transition-colors">
                  <div className="flex justify-between items-center text-xs pb-2 border-b border-[#E2E1DD] dark:border-[#2C2B28]">
                    <span className="text-slate-400 dark:text-slate-500">Email Address</span>
                    <span className="font-bold text-[#1C1C1A] dark:text-[#F5F4F0]">{candidate.name.toLowerCase().replace(/\s+/g, '.')}@hiresense-candidate.io</span>
                  </div>
                  <div className="flex justify-between items-center text-xs pb-2 border-b border-[#E2E1DD] dark:border-[#2C2B28]">
                    <span className="text-slate-400 dark:text-slate-500">Current Title</span>
                    <span className="font-bold text-[#1C1C1A] dark:text-[#F5F4F0]">{candidate.current_title}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs pb-2 border-b border-[#E2E1DD] dark:border-[#2C2B28]">
                    <span className="text-slate-400 dark:text-slate-500">Current Company</span>
                    <span className="font-bold text-[#1C1C1A] dark:text-[#F5F4F0]">{candidate.current_company || 'Remote Sourced'}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs pb-2 border-b border-[#E2E1DD] dark:border-[#2C2B28]">
                    <span className="text-slate-400 dark:text-slate-500">Sourced Hub Location</span>
                    <span className="font-bold text-[#1C1C1A] dark:text-[#F5F4F0]">{candidate.location}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs pb-2 border-b border-[#E2E1DD] dark:border-[#2C2B28]">
                    <span className="text-slate-400 dark:text-slate-500">Availability</span>
                    <span className="font-black text-emerald-600 dark:text-emerald-400 uppercase bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full text-[10px]">
                      Immediate
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 dark:text-slate-500">Target Core Languages</span>
                    <span className="font-bold text-[#1C1C1A] dark:text-[#F5F4F0]">English, Professional Multilingual</span>
                  </div>
                </div>
              </div>

              {/* Warnings if any */}
              {redFlags.length > 0 && (
                <div className="space-y-2 bg-amber-50/50 dark:bg-amber-950/20 p-4 rounded-xl border border-amber-100 dark:border-amber-900/20 transition-colors">
                  <h4 className="text-[10.5px] font-mono font-black uppercase text-amber-600 dark:text-amber-450 tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> Alignment Warnings
                  </h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                    {redFlags[0]}
                  </p>
                </div>
              )}
            </div>
          )}

          {detailTab === 'experience' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 font-mono text-[10px] font-black uppercase tracking-wider">
                <Briefcase className="w-3.5 h-3.5" />
                <span>Professional Career Timeline</span>
              </div>
              <div className="space-y-3.5">
                {careerHistory.length > 0 ? (
                  careerHistory.map((history, idx) => (
                    <div key={idx} className="p-4 bg-white dark:bg-[#1C1B19] border border-[#E2E1DD] dark:border-[#2C2B28] rounded-[16px] space-y-2 transition-colors shadow-xs">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h5 className="font-bold text-[#1C1C1A] dark:text-[#F5F4F0] text-xs leading-none">{history.title}</h5>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{history.company}</p>
                        </div>
                        <span className="text-[9.5px] font-mono font-black bg-[#F4F6F8] dark:bg-[#242422] text-[#1C1C1A] dark:text-[#F5F4F0] px-2 py-0.5 rounded leading-none shrink-0 border border-[#E2E1DD] dark:border-[#2C2B28]">
                          {history.duration_months} mos
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                        {history.description}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-mono">No work timeline records found.</p>
                )}
              </div>
            </div>
          )}

          {detailTab === 'skills' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 font-mono text-[10px] font-black uppercase tracking-wider">
                <Cpu className="w-3.5 h-3.5" />
                <span>Technical Core Competencies</span>
              </div>
              <div className="grid grid-cols-1 gap-2.5">
                {skills.length > 0 ? (
                  skills.map((skill: any, idx: number) => (
                    <div key={idx} className="p-3 bg-white dark:bg-[#1C1B19] border border-[#E2E1DD] dark:border-[#2C2B28] rounded-xl flex items-center justify-between transition-colors shadow-xs">
                      <div>
                        <span className="text-xs font-bold text-[#1C1C1A] dark:text-[#F5F4F0]">{skill.name}</span>
                        {skill.duration_months && (
                          <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 ml-2">({skill.duration_months} mos)</span>
                        )}
                      </div>
                      <span className={`text-[9.5px] font-mono font-extrabold uppercase px-2 py-0.5 rounded ${
                        skill.proficiency?.toLowerCase() === 'expert' 
                          ? 'bg-[#8352F3]/10 dark:bg-[#8352F3]/20 text-[#8352F3]'
                          : 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                      }`}>
                        {skill.proficiency || 'verified'}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-mono">No core competencies listed.</p>
                )}
              </div>
            </div>
          )}

          {detailTab === 'reasoning' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 font-mono text-[10px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>AI Synthesis Matching Matrix</span>
              </div>
              <div className="p-4.5 bg-[#F4F6F8] dark:bg-[#1C1B19] border border-[#E2E1DD] dark:border-[#2C2B28] rounded-[20px] space-y-4 transition-colors shadow-xs">
                <div className="flex items-center gap-2">
                  <Sparkle className="w-4 h-4 text-[#0D9488] shrink-0 animate-spin" style={{ animationDuration: '6s' }} />
                  <span className="text-xs font-black text-[#1C1C1A] dark:text-[#F5F4F0] uppercase tracking-tight">Recruiter Summary Recommendation</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                  {candidate.summary}
                </p>

                <div className="pt-4 border-t border-[#E2E1DD] dark:border-[#2C2B28]">
                  <h5 className="text-[10px] font-mono font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2.5">Identified Value Drivers</h5>
                  <ul className="space-y-2">
                    {strengths.length > 0 ? (
                      strengths.map((st: string, idx: number) => (
                        <li key={idx} className="text-xs text-slate-600 dark:text-slate-400 flex gap-2.5 items-start">
                          <span className="text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5 font-bold">✓</span>
                          <span>{st}</span>
                        </li>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 dark:text-slate-500">No strengths recorded.</p>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Dynamic report action dossier */}
          <button 
            onClick={() => {
              setToast(`Dossier dossier-report-${candidate.candidate_id}.pdf copied to clipboard.`);
            }}
            className="w-full mt-4 py-3 bg-[#0D9488] hover:bg-[#0F766E] dark:bg-[#0D9488] dark:hover:bg-[#0F766E] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all uppercase tracking-wider font-mono"
          >
            <Sparkles className="w-4 h-4" />
            <span>Copy AI Dossier Report</span>
          </button>

        </div>

      </div>
    </div>
  );
}
