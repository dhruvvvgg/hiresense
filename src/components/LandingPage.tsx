import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Sliders, ShieldCheck, ArrowRight, Layers, 
  Cpu, AlertTriangle, Check, ArrowDown, HelpCircle, 
  BookOpen, Compass, Zap
} from 'lucide-react';

interface LandingPageProps {
  onEnterDashboard: () => void;
}

export default function LandingPage({ onEnterDashboard }: LandingPageProps) {
// Simple periodic simulation for a live sourcing stream
  const [liveStream, setLiveStream] = useState<{name: string, role: string, score: number, type: string}[]>([
    { name: 'Alex Rivera', role: 'Staff Go Dev', score: 94, type: 'Indexed Resume' },
    { name: 'Diana Chen', role: 'Lead ML Engineer', score: 89, type: 'Parsed GitHub Profile' },
    { name: 'Kenji Sato', role: 'iOS Architect', score: 91, type: 'Dossier Refined' }
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      const names = ['Clara Oswald', 'Ryan Reynolds', 'Evelyn Foster', 'Niko Bellic', 'Sora Takahashi', 'Amelia Earhart', 'David Zhang', 'Zoe Kravitz'];
      const roles = ['Principal SRE', 'Senior React Native Eng', 'Rust Compiler Specialist', 'C++ Game Systems Lead', 'Data Platform Engineer', 'Kubernetes Expert'];
      const types = ['Dossier Refined', 'Parsed GitHub Profile', 'Indexed Resume', 'Calibration Matched'];
      
      const newEntry = {
        name: names[Math.floor(Math.random() * names.length)],
        role: roles[Math.floor(Math.random() * roles.length)],
        score: Math.floor(Math.random() * 25) + 75,
        type: types[Math.floor(Math.random() * types.length)]
      };
      
      setLiveStream(prev => [newEntry, ...prev.slice(0, 2)]);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  // Mouse move custom spotlight tracker
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
  };

  return (
    <div className="w-full bg-[#F4F6F8] dark:bg-[#121211] text-[#1C1C1A] dark:text-[#F5F4F0] transition-colors duration-300">
      
      {/* SECTION 1: HERO SECTION */}
      <section className="relative overflow-hidden py-20 md:py-32 border-b border-slate-200 dark:border-slate-800">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-gradient-to-br from-[#0D9488]/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-[#8352F3]/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-6xl mx-auto px-6 relative z-10 text-center md:text-left">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0D9488]/5 dark:bg-[#0D9488]/10 border border-[#0D9488]/15 dark:border-[#0D9488]/20 text-[#0D9488] dark:text-teal-400 font-mono text-[10px] font-black uppercase tracking-wider mb-8">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>Next-Generation Sourcing Intelligence</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-[#1C1C1A] dark:text-[#F5F4F0] tracking-tight leading-tight uppercase font-sans">
                HireSense <span className="text-[#0D9488]">Neural</span> Evaluation Suite
              </h1>
              
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl font-medium">
                A high-precision candidate scoring and evaluation harness for fast-moving hiring teams. We index, verify, and rank candidate dossiers using multi-dimensional neural weights—recalculated instantly based on your exact requirements.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
                <button
                  onClick={onEnterDashboard}
                  className="w-full sm:w-auto bg-[#0D9488] hover:bg-[#0F766E] text-white font-black text-xs uppercase tracking-wider px-8 py-4.5 rounded-xl flex items-center justify-center gap-2.5 cursor-pointer shadow-md hover:shadow-lg transform active:scale-98 transition-all"
                >
                  <span>Launch Candidate Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                
                <span className="text-[11px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  100 Verified Profiles Preloaded
                </span>
              </div>

              {/* Sourcing Stream Log */}
              <div className="pt-8 border-t border-slate-200/50 dark:border-slate-800/50">
                <div className="flex items-center gap-2 mb-3.5 justify-center md:justify-start">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-mono text-[9px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                    Live Neural Sourcing Pipeline
                  </span>
                </div>
                <div className="space-y-2 max-w-xl mx-auto md:mx-0">
                  {liveStream.map((log, index) => (
                    <div 
                      key={index} 
                      className="p-3 rounded-xl bg-white/60 dark:bg-[#1C1B19]/40 border border-slate-200/50 dark:border-[#2C2B28]/50 flex items-center justify-between text-left text-[11px] transition-all duration-500 animate-fade-in"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[8px] font-black uppercase text-[#8352F3] bg-[#8352F3]/5 dark:bg-[#8352F3]/15 px-2 py-0.5 rounded-md border border-[#8352F3]/10 dark:border-[#8352F3]/25">
                          {log.type}
                        </span>
                        <div>
                          <span className="font-black text-[#1C1C1A] dark:text-[#F5F4F0]">{log.name}</span>
                          <span className="text-slate-300 dark:text-slate-600 mx-1.5">•</span>
                          <span className="text-slate-500 dark:text-slate-400 font-semibold">{log.role}</span>
                        </div>
                      </div>
                      <span className="font-mono font-black text-emerald-600 dark:text-emerald-400 text-xs bg-emerald-500/5 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/15">
                        {log.score}% match
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* QUICK HIGHLIGHT STATS WITH SPOTLIGHT BENTO CARDS */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              
              <div 
                onMouseMove={handleMouseMove}
                className="bento-card spotlight-card p-5 rounded-[20px] shadow-xs flex flex-col justify-between h-36 text-left transition-colors duration-300 cursor-default"
              >
                <div className="p-2.5 bg-purple-50 dark:bg-purple-950/20 text-[#8352F3] rounded-lg w-fit border border-purple-100/50 dark:border-purple-900/20">
                  <Layers className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="text-2xl font-black text-[#1C1C1A] dark:text-[#F5F4F0] block font-mono">10,000+</span>
                  <span className="text-[10px] uppercase font-mono font-black text-slate-400 dark:text-slate-500 tracking-wider">Indexed Resumes</span>
                </div>
              </div>

              <div 
                onMouseMove={handleMouseMove}
                className="bento-card spotlight-card p-5 rounded-[20px] shadow-xs flex flex-col justify-between h-36 text-left transition-colors duration-300 cursor-default"
              >
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-lg w-fit border border-emerald-100/50 dark:border-emerald-900/20">
                  <ShieldCheck className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="text-2xl font-black text-[#1C1C1A] dark:text-[#F5F4F0] block font-mono">100%</span>
                  <span className="text-[10px] uppercase font-mono font-black text-slate-400 dark:text-slate-500 tracking-wider">Fully Verified</span>
                </div>
              </div>

              <div 
                onMouseMove={handleMouseMove}
                className="bento-card spotlight-card p-5 rounded-[20px] shadow-xs flex flex-col justify-between h-36 text-left transition-colors duration-300 col-span-2 cursor-default"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#0D9488]/5 dark:bg-[#0D9488]/10 text-[#0D9488] rounded-lg w-fit border border-[#0D9488]/10">
                    <Sliders className="w-4.5 h-4.5" />
                  </div>
                  <h4 className="text-[11px] font-black uppercase text-[#1C1C1A] dark:text-[#F5F4F0] tracking-wider font-mono">Precision Ranking Matrix</h4>
                </div>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium mt-2">
                  Explore preloaded verified candidates sorted dynamically by alignment index. Discover best-fit engineers mapped with geographic proximity and technical stacks.
                </p>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* SECTION 2: THE FOUR ALGORITHMIC PILLARS */}
      <section className="py-20 bg-white dark:bg-[#161514] border-b border-slate-200 dark:border-slate-800 transition-colors duration-300 relative">
        <div className="ambient-radial-orange" />
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-[10px] font-mono font-black text-[#8352F3] uppercase tracking-widest">Scientific Framework</span>
            <h2 className="text-3xl font-black text-[#1C1C1A] dark:text-[#F5F4F0] uppercase tracking-tight">Four Dimensions of Talent Fit</h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
              We look beyond basic keyword matches. Our engine computes high-precision scores against four distinct criteria to synthesize a master alignment index.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            <div 
              onMouseMove={handleMouseMove}
              className="bento-card spotlight-card p-6 rounded-2xl bg-[#F4F6F8] dark:bg-[#1C1B19] shadow-xs space-y-4 cursor-default transition-all duration-300"
            >
              <div className="p-3 bg-[#0D9488]/10 text-[#0D9488] rounded-xl w-fit">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="font-sans font-black text-sm uppercase tracking-tight text-[#1C1C1A] dark:text-[#F5F4F0]">Technical Skills Fit</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Evaluates keyword density, language expertise, tech-stack overlap, and duration of active repository and workplace usage.
              </p>
            </div>

            <div 
              onMouseMove={handleMouseMove}
              className="bento-card spotlight-card p-6 rounded-2xl bg-[#F4F6F8] dark:bg-[#1C1B19] shadow-xs space-y-4 cursor-default transition-all duration-300"
            >
              <div className="p-3 bg-purple-50 dark:bg-purple-950/20 text-[#8352F3] rounded-xl w-fit">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-sans font-black text-sm uppercase tracking-tight text-[#1C1C1A] dark:text-[#F5F4F0]">Career Stability</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Tracks median company tenure, employment gaps, promotion speed, and structural role stability to detect trajectory risks.
              </p>
            </div>

            <div 
              onMouseMove={handleMouseMove}
              className="bento-card spotlight-card p-6 rounded-2xl bg-[#F4F6F8] dark:bg-[#1C1B19] shadow-xs space-y-4 cursor-default transition-all duration-300"
            >
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-xl w-fit">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="font-sans font-black text-sm uppercase tracking-tight text-[#1C1C1A] dark:text-[#F5F4F0]">Hub Location</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Checks geographical proximity to key physical company hubs, assessing relocatability factors and local hybrid alignment.
              </p>
            </div>

            <div 
              onMouseMove={handleMouseMove}
              className="bento-card spotlight-card p-6 rounded-2xl bg-[#F4F6F8] dark:bg-[#1C1B19] shadow-xs space-y-4 cursor-default transition-all duration-300"
            >
              <div className="p-3 bg-blue-50 dark:bg-blue-950/20 text-blue-600 rounded-xl w-fit">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-sans font-black text-sm uppercase tracking-tight text-[#1C1C1A] dark:text-[#F5F4F0]">Education Match</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Weighs formal computer science pedigree, high-tier educational institutions, specialized training, and research credentials.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* SECTION 4: PLATFORM CAPABILITIES */}
      <section className="py-20 bg-white dark:bg-[#161514] border-b border-slate-200 dark:border-slate-800 transition-colors duration-300 relative">
        <div className="ambient-radial-indigo" />
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div 
              onMouseMove={handleMouseMove}
              className="bento-card spotlight-card p-6.5 rounded-2xl bg-[#F4F6F8] dark:bg-[#1C1B19] shadow-xs space-y-3 text-left transition-colors cursor-default"
            >
              <div className="flex items-center gap-2 text-[#0D9488] font-black text-xs uppercase tracking-wider font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488]" />
                <span>Risk & Alignment Audits</span>
              </div>
              <h3 className="text-sm font-black text-[#1C1C1A] dark:text-[#F5F4F0] uppercase tracking-tight">Timeline Warning Flags</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Never miss alignment discrepancies. We automatically highlight short tenures, high-frequency job shifts, or critical geographic mismatches to let recruiters coordinate risk reviews immediately.
              </p>
            </div>

            <div 
              onMouseMove={handleMouseMove}
              className="bento-card spotlight-card p-6.5 rounded-2xl bg-[#F4F6F8] dark:bg-[#1C1B19] shadow-xs space-y-3 text-left transition-colors cursor-default"
            >
              <div className="flex items-center gap-2 text-[#8352F3] font-black text-xs uppercase tracking-wider font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8352F3]" />
                <span>Decision Support</span>
              </div>
              <h3 className="text-sm font-black text-[#1C1C1A] dark:text-[#F5F4F0] uppercase tracking-tight">AI Dossier Synthesis</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Each candidate includes a structured Recruiter Synthesis summarizing value drivers, core capabilities, work history milestones, and an instant actionable fit recommendation.
              </p>
            </div>

            <div 
              onMouseMove={handleMouseMove}
              className="bento-card spotlight-card p-6.5 rounded-2xl bg-[#F4F6F8] dark:bg-[#1C1B19] shadow-xs space-y-3 text-left transition-colors cursor-default"
            >
              <div className="flex items-center gap-2 text-emerald-600 font-black text-xs uppercase tracking-wider font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>Seamless Management</span>
              </div>
              <h3 className="text-sm font-black text-[#1C1C1A] dark:text-[#F5F4F0] uppercase tracking-tight">Interactive Review Queue</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Filter by high matches, track candidate pipeline states (Applied, Reviewing, Shortlisted, Offered), and easily export dynamic AI Dossier summaries to your clipboard with one click.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* SECTION 5: FAQS / TRAJECTORY HELP */}
      <section className="py-20 bg-[#F4F6F8] dark:bg-[#121211] border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-6">
          
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-[10px] font-mono font-black text-[#8352F3] uppercase tracking-widest">Platform Intelligence FAQ</span>
            <h2 className="text-2xl font-black text-[#1C1C1A] dark:text-[#F5F4F0] uppercase tracking-tight">Frequently Answered Mechanics</h2>
          </div>

          <div className="space-y-6">
            
            <div className="p-5 rounded-xl bg-white dark:bg-[#1C1B19] border border-slate-200/60 dark:border-[#2C2B28] text-left transition-colors">
              <h4 className="text-xs font-black uppercase text-[#1C1C1A] dark:text-[#F5F4F0] tracking-tight">How is the Neural Match Score calculated?</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 leading-relaxed font-medium">
                Every candidate is evaluated on a scale of 0-100 across skills, tenure, location, and credentials. We compute a standardized synthesis of those scores, ranking and presenting the top profiles instantly.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-[#1C1B19] border border-slate-200/60 dark:border-[#2C2B28] text-left transition-colors">
              <h4 className="text-xs font-black uppercase text-[#1C1C1A] dark:text-[#F5F4F0] tracking-tight">Can we sync candidate status changes?</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 leading-relaxed font-medium">
                Yes. Pipeline stages (Applied, Shortlisted, Offered, Rejected, etc.) are synchronized with your local browser storage instantly, allowing you to filter your review queue cleanly without losing progress.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* SECTION 6: CALL TO ACTION BOTTOM BANNER */}
      <section className="py-24 relative overflow-hidden bg-white dark:bg-[#161514] text-center transition-colors duration-300">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-[#0D9488]/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-3xl mx-auto px-6 relative z-10 space-y-6">
          <span className="text-[10px] font-mono font-black text-[#0D9488] uppercase tracking-widest">Enterprise Ready</span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#1C1C1A] dark:text-[#F5F4F0] uppercase tracking-tight">
            Optimize Your Engineering Sourcing Pipeline
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium max-w-xl mx-auto">
            Access verified candidate lists with zero latency. 100 verified dossiers and comprehensive alignment scoring built for engineering teams that demand precision.
          </p>
          
          <div className="pt-4">
            <button
              onClick={onEnterDashboard}
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-black text-xs uppercase tracking-wider px-10 py-5 rounded-xl inline-flex items-center gap-2.5 cursor-pointer shadow-md hover:shadow-lg transition-all"
            >
              <span>Explore Candidate Matrix Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
