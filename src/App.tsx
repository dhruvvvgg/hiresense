import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, Sliders, ChevronRight, AlertTriangle, Cpu, HelpCircle,
  Sun, Moon, Star, RefreshCw, FileText, Check, Layers, Sparkles, Home,
  MapPin, GraduationCap, X, ArrowUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { Candidate } from './types';
import LandingPage from './components/LandingPage';
import CandidateDetailPanel from './components/CandidateDetailPanel';

function App() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Search query state
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Filter tab state
  const [filterTab, setFilterTab] = useState<'all' | 'starred'>('all');

  // Starred/Liked candidates state stored in localStorage
  const [starredCandidates, setStarredCandidates] = useState<Record<string, boolean>>(() => {
    const stored = localStorage.getItem('hiresense-starred-candidates');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error(e);
      }
    }
    return {};
  });

  // Sync starred candidates to localStorage
  useEffect(() => {
    localStorage.setItem('hiresense-starred-candidates', JSON.stringify(starredCandidates));
  }, [starredCandidates]);

  // Starred count
  const starredCount = useMemo(() => {
    return Object.values(starredCandidates).filter(Boolean).length;
  }, [starredCandidates]);

  // Detail slide-over panel
  const [detailPanelOpen, setDetailPanelOpen] = useState<boolean>(false);

  // Two distinct views state toggle
  const [isLaunched, setIsLaunched] = useState<boolean>(false);

  // Candidate pipeline statuses stored in localStorage
  const [candidateStatuses, setCandidateStatuses] = useState<Record<string, 'Applied' | 'Reviewing' | 'Shortlisted' | 'Offered' | 'Archived' | 'Rejected'>>(() => {
    const stored = localStorage.getItem('hiresense-candidate-statuses');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error(e);
      }
    }
    return {};
  });

  // Sync candidate statuses to localStorage
  useEffect(() => {
    localStorage.setItem('hiresense-candidate-statuses', JSON.stringify(candidateStatuses));
  }, [candidateStatuses]);

  // Dark mode state
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('hiresense-theme');
      if (stored) return stored === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Sync dark mode class with document element
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('hiresense-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('hiresense-theme', 'light');
    }
  }, [isDark]);

  // Toast notification
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Scroll tracking for floating Back-to-Top control
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Close candidate detail panel on Escape keypress
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && detailPanelOpen) {
        setDetailPanelOpen(false);
        setToast("Closed candidate profile");
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [detailPanelOpen]);

  const handleEnterDashboard = () => {
    setIsLaunched(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Fetch candidate dataset
  useEffect(() => {
    fetch('/candidates_data.json')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load candidate database');
        return res.json();
      })
      .then((data: Candidate[]) => {
        setCandidates(data);
        if (data.length > 0) {
          setSelectedCandidateId(data[0].candidate_id);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // Filter, sort by score descending, assign rank sequentially based on score order, and slice to TOP 100
  const top100Candidates = useMemo(() => {
    let list = [...candidates];

    // Starred candidates filter
    if (filterTab === 'starred') {
      list = list.filter(c => starredCandidates[c.candidate_id]);
    }

    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c => 
        c.name.toLowerCase().includes(q) || 
        c.candidate_id.toLowerCase().includes(q) || 
        c.headline.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q)
      );
    }

    // Sort by score descending (highest score first)
    list.sort((a, b) => b.score - a.score);

    // Map to assign ranks sequentially based on their position in the sorted list
    const rankedList = list.map((c, index) => ({
      ...c,
      rank: index + 1
    }));

    // Enforce ranking list ceiling of exactly the top 100 candidates
    return rankedList.slice(0, 100);
  }, [candidates, searchQuery, filterTab, starredCandidates]);

  // Selected candidate object
  const selectedCandidate = useMemo(() => {
    return top100Candidates.find(c => c.candidate_id === selectedCandidateId) || top100Candidates[0] || null;
  }, [top100Candidates, selectedCandidateId]);

  // Dynamically calculate mean compatibility score of top100Candidates
  const avgScore = useMemo(() => {
    if (top100Candidates.length === 0) return 0;
    const total = top100Candidates.reduce((sum, c) => sum + c.score, 0);
    return Math.round(total / top100Candidates.length);
  }, [top100Candidates]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F6F8] dark:bg-[#121211] text-[#1C1C1A] dark:text-[#F5F4F0] flex flex-col items-center justify-center gap-4 relative overflow-hidden">
        <div className="grain-overlay" />
        <div className="w-12 h-12 rounded-full border-4 border-slate-200 dark:border-slate-800 border-t-[#0D9488] animate-spin" />
        <span className="font-mono text-[10px] tracking-widest text-[#0D9488] uppercase font-bold animate-pulse">Initializing Hiresense Suite...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F4F6F8] dark:bg-[#121211] text-rose-600 flex flex-col items-center justify-center p-6 text-center font-mono text-xs">
        <AlertTriangle className="w-8 h-8 mb-2 animate-bounce" />
        <p className="font-black">Fatal Dossier Error: {error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 px-4 py-2 bg-[#0D9488] text-white font-bold rounded-lg cursor-pointer hover:bg-[#0F766E]"
        >
          Retry Calibration
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300 relative bg-[#F4F6F8] dark:bg-[#121211]">
      <div className="grain-overlay" />

      {/* FLOATING TOP BRAND NAVIGATION HEADER */}
      <header className="sticky top-0 z-40 w-full bg-[#F4F6F8]/80 dark:bg-[#121211]/80 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800/80 py-3 px-6 transition-colors">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          
          {/* Left: Branding */}
          <div 
            onClick={() => {
              setIsLaunched(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0D9488] to-[#14B8A6] flex items-center justify-center text-white font-black text-xs shadow-md shadow-teal-500/10 dark:shadow-none transform group-hover:scale-105 transition-all duration-300">
              <Sparkles className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-sans font-black text-sm uppercase tracking-wider text-[#1C1C1A] dark:text-[#F5F4F0] group-hover:text-[#0D9488] transition-colors duration-300">
                HireSense
              </span>
              <span className="block font-mono text-[8px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-widest leading-none mt-0.5">
                Enterprise Talent Suite
              </span>
            </div>
          </div>

          {/* Right: Navigation Tabs + Theme Toggle */}
          <div className="flex items-center gap-4">
            {/* Navigation Tabs */}
            <div className="flex items-center gap-1 bg-slate-100/60 dark:bg-slate-900/60 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
              <button
                onClick={() => {
                  setIsLaunched(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-3 py-1.5 rounded-lg font-sans font-black text-[10px] uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  !isLaunched 
                    ? 'bg-white dark:bg-[#1C1B19] text-[#0D9488] dark:text-teal-400 shadow-xs border border-slate-200/50 dark:border-slate-800/50' 
                    : 'text-slate-450 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>

              <button
                onClick={() => {
                  setIsLaunched(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-3 py-1.5 rounded-lg font-sans font-black text-[10px] uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  isLaunched 
                    ? 'bg-white dark:bg-[#1C1B19] text-[#0D9488] dark:text-teal-400 shadow-xs border border-slate-200/50 dark:border-slate-800/50' 
                    : 'text-slate-450 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={() => setIsDark(!isDark)}
              className="p-2 rounded-xl border border-slate-200/60 dark:border-slate-800/60 bg-white dark:bg-[#1C1B19] hover:bg-slate-100 dark:hover:bg-[#1C1B19] text-slate-500 dark:text-slate-400 cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-xs"
              title="Toggle theme mode"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>
          </div>

        </div>
      </header>

      {/* PRIMARY CONTEXT BODY */}
      <main className="flex-1 w-full flex flex-col relative overflow-hidden">
        <AnimatePresence mode="wait">
          {!isLaunched ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="w-full"
            >
              <LandingPage onEnterDashboard={handleEnterDashboard} />
            </motion.div>
          ) : (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="w-full"
            >
              {/* CANDIDATE EVALUATION DASHBOARD */}
              <div 
                id="candidate-evaluation-dashboard"
                className="max-w-6xl w-full mx-auto px-6 py-12 space-y-8"
              >
          {/* Section Indicator with Premium Metrics Panel */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-xl font-black text-[#1C1C1A] dark:text-[#F5F4F0] uppercase tracking-tight flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[#0D9488]" />
                <span>Top 100 Engineering Talent Matrix</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
                Verified developer profiles sorted in descending order of matching score. Click any profile to view full dossier history.
              </p>
            </div>
            {/* Quick Metrics Panel */}
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <div className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C1B19] border border-slate-200/50 dark:border-slate-800 flex flex-col min-w-[100px] text-left shadow-xs transition-all duration-300">
                <span className="text-[8px] font-mono font-black text-slate-400 uppercase tracking-wider">Indexed Pool</span>
                <span className="text-sm font-mono font-black text-[#1C1C1A] dark:text-[#F5F4F0] mt-0.5">{candidates.length}</span>
              </div>
              <div className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C1B19] border border-slate-200/50 dark:border-slate-800 flex flex-col min-w-[100px] text-left shadow-xs transition-all duration-300">
                <span className="text-[8px] font-mono font-black text-slate-400 uppercase tracking-wider">Queue Active</span>
                <span className="text-sm font-mono font-black text-amber-500 mt-0.5">{starredCount}</span>
              </div>
            </div>
          </div>

          {/* TABLE CONTROLS & REVIEWS */}
          <div className="p-5 rounded-[24px] bg-white dark:bg-[#1C1B19] border border-slate-200/70 dark:border-[#2C2B28] overflow-hidden shadow-xs transition-colors">
            
            {/* Header filters */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex flex-col text-left">
                <h3 className="font-sans font-black text-xs uppercase tracking-wider text-[#1C1C1A] dark:text-[#F5F4F0]">
                  Talent Registry
                </h3>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">
                  {filterTab === 'starred' 
                    ? `Showing ${top100Candidates.length} starred profiles awaiting review` 
                    : `Showing top ${top100Candidates.length} high-fidelity developer dossiers`}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                {/* Tabs for All vs Review Queue */}
                <div className="flex items-center gap-1 p-1 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800">
                  <button
                    onClick={() => {
                      setFilterTab('all');
                      setToast("Viewing all candidate profiles");
                    }}
                    className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg cursor-pointer transition-all ${
                      filterTab === 'all'
                        ? 'bg-white dark:bg-[#1C1B19] text-[#0D9488] dark:text-teal-400 shadow-sm border border-slate-200/50 dark:border-slate-800/50'
                        : 'text-slate-450 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    All Dossiers
                  </button>
                  <button
                    onClick={() => {
                      setFilterTab('starred');
                      setToast("Viewing Review Queue");
                    }}
                    className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg cursor-pointer transition-all flex items-center gap-1.5 ${
                      filterTab === 'starred'
                        ? 'bg-white dark:bg-[#1C1B19] text-[#0D9488] dark:text-teal-400 shadow-sm border border-slate-200/50 dark:border-slate-800/50'
                        : 'text-slate-450 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <Star className={`w-3 h-3 ${filterTab === 'starred' ? 'fill-current text-amber-500' : ''}`} />
                    <span>Review Queue</span>
                    {starredCount > 0 && (
                      <span className="px-1.5 py-0.5 text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-md font-mono font-bold">
                        {starredCount}
                      </span>
                    )}
                  </button>
                </div>

                {/* Search */}
                <div className="relative flex-1 sm:flex-none">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search candidate registry..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full sm:w-60 text-[11px] font-medium pl-9 pr-8 py-2 bg-slate-50 dark:bg-[#121211] border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:bg-white dark:focus:bg-[#242422] focus:border-[#0D9488]/30 dark:text-slate-200 transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setToast("Cleared search filter");
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none p-0.5 rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-800/50 cursor-pointer transition-all"
                      title="Clear search"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* CANDIDATES TABLE */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-mono font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                    <th className="py-3.5 px-4 w-20 text-left">Rank</th>
                    <th className="py-3.5 px-4 text-left">Candidate Profile</th>
                    <th className="py-3.5 px-4 w-28 text-center">Score</th>
                    <th className="py-3.5 px-4 w-32 text-center">Save/Star</th>
                    <th className="py-3.5 px-4 w-12 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-xs">
                  {top100Candidates.length === 0 ? (
                    filterTab === 'starred' ? (
                      <tr>
                        <td colSpan={5} className="py-20 text-center px-4">
                          <div className="max-w-md mx-auto flex flex-col items-center justify-center space-y-4">
                            <div className="p-4 rounded-full bg-slate-50 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 text-slate-350 dark:text-slate-600">
                              <Star className="w-8 h-8" />
                            </div>
                            <div className="space-y-1">
                              <h4 className="font-sans font-black text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">
                                Review Queue is Empty
                              </h4>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                                You haven't flagged any candidates for active tracking yet. Star profiles in the Talent Registry to save them here for active consideration.
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                setFilterTab('all');
                                setToast("Viewing all candidates");
                              }}
                              className="px-4 py-2 bg-slate-950 hover:bg-slate-800 dark:bg-[#1C1B19] dark:hover:bg-[#2C2B28] text-white border border-slate-250/20 dark:border-slate-800 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-xs"
                            >
                              Browse Talent Registry
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-20 text-center px-4">
                          <div className="max-w-md mx-auto flex flex-col items-center justify-center space-y-4">
                            <div className="p-4 rounded-full bg-slate-50 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800 text-slate-350 dark:text-slate-600">
                              <Search className="w-8 h-8" />
                            </div>
                            <div className="space-y-1">
                              <h4 className="font-sans font-black text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">
                                No Profiles Found
                              </h4>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                                We couldn't find any profiles matching "{searchQuery}" in our candidate registry. Double-check your spelling or clear the search query.
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                setSearchQuery('');
                                setToast("Search query cleared");
                              }}
                              className="px-4 py-2 bg-slate-950 hover:bg-slate-800 dark:bg-[#1C1B19] dark:hover:bg-[#2C2B28] text-white border border-slate-250/20 dark:border-slate-800 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-xs"
                            >
                              Clear Search Filter
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  ) : (
                    top100Candidates.map((c, idx) => {
                      const isSelected = selectedCandidateId === c.candidate_id;
                      const isStarred = !!starredCandidates[c.candidate_id];

                      return (
                        <tr
                          key={c.candidate_id}
                          onClick={() => {
                            setSelectedCandidateId(c.candidate_id);
                            setDetailPanelOpen(true);
                          }}
                          className={`group hover:bg-slate-50/70 dark:hover:bg-[#1C1B19]/50 cursor-pointer transition-all border-b border-slate-100/60 dark:border-slate-800/40 ${
                            isSelected ? 'bg-[#0D9488]/5 dark:bg-[#0D9488]/10' : ''
                          }`}
                        >
                          {/* Rank indicator with specific medals for top 3 */}
                          <td className={`py-4 px-4 w-20 text-left font-mono font-black text-slate-400 transition-all duration-300 ${
                            isSelected ? 'border-l-4 border-l-[#0D9488] pl-3' : ''
                          }`}>
                            {c.rank === 1 ? (
                              <span className="inline-flex w-6 h-6 rounded-full bg-amber-500 text-white items-center justify-center font-bold text-[10px] shadow-sm">1</span>
                            ) : c.rank === 2 ? (
                              <span className="inline-flex w-6 h-6 rounded-full bg-slate-400 text-white items-center justify-center font-bold text-[10px] shadow-sm">2</span>
                            ) : c.rank === 3 ? (
                              <span className="inline-flex w-6 h-6 rounded-full bg-amber-700 text-white items-center justify-center font-bold text-[10px] shadow-sm">3</span>
                            ) : (
                              <span className="text-[11px] text-slate-450 dark:text-slate-500 font-bold pl-1">#{c.rank}</span>
                            )}
                          </td>

                           {/* Candidate Information */}
                          <td className="py-4 px-4 text-left">
                            <div>
                              <h4 className="font-bold text-slate-800 dark:text-slate-200 leading-none group-hover:text-[#0D9488] dark:group-hover:text-teal-400 transition-colors">
                                {c.name}
                              </h4>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
                                {c.current_title} <span className="text-slate-300 dark:text-slate-700 mx-1">•</span> {c.years_of_experience} yrs exp
                              </p>
                            </div>
                          </td>

                          {/* Matching Score Circle */}
                          <td className="py-4 px-4 w-28 text-center">
                            <span className="inline-flex px-2.5 py-1 rounded-full font-mono font-black text-xs text-emerald-600 bg-emerald-500/5 dark:text-emerald-400 dark:bg-emerald-500/10 border border-emerald-500/15">
                              {c.score}%
                            </span>
                          </td>

                          {/* Star/Like Action Column */}
                          <td className="py-4 px-4 w-32 text-center" onClick={e => e.stopPropagation()}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setStarredCandidates(prev => {
                                  const updated = { ...prev, [c.candidate_id]: !isStarred };
                                  setToast(!isStarred ? `Added ${c.name} to Review Queue` : `Removed ${c.name} from Review Queue`);
                                  return updated;
                                });
                              }}
                              className={`p-2 rounded-lg border transition-all duration-200 cursor-pointer ${
                                isStarred
                                  ? 'bg-amber-500/10 border-amber-500/20 text-amber-500 hover:bg-amber-500/20 hover:scale-105 active:scale-95 shadow-2xs'
                                  : 'bg-slate-50 border-slate-200/50 hover:border-amber-500/30 text-slate-400 hover:text-amber-500 hover:scale-105 active:scale-95 dark:bg-[#121211] dark:border-slate-800/80 shadow-2xs'
                              }`}
                              title={isStarred ? "Remove from Review Queue" : "Add to Review Queue"}
                            >
                              <Star className={`w-4 h-4 ${isStarred ? 'fill-current text-amber-500' : ''}`} />
                            </button>
                          </td>

                          {/* Arrow at far right showing on hover */}
                          <td className="py-4 px-4 w-12 text-right">
                            <ChevronRight className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-[#0D9488] dark:group-hover:text-teal-400 transform group-hover:translate-x-1 opacity-0 group-hover:opacity-100 transition-all duration-200 inline-block" />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer Counts summary */}
            <div className="p-4 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800/80 rounded-b-2xl flex justify-between items-center text-[10.5px] text-slate-400 dark:text-slate-500 font-mono">
              {filterTab === 'all' ? (
                <span>Showing {top100Candidates.length} of {candidates.slice(0, 100).length} top-ranked candidates</span>
              ) : (
                <span>Showing {top100Candidates.length} candidate{top100Candidates.length === 1 ? '' : 's'} in review queue</span>
              )}
              <span className="font-bold uppercase tracking-wider text-[9px]">Sourced and Indexed Matrix</span>
            </div>

          </div>

        </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* MODULAR COMPONENT INSPECT SLIDE-OVER */}
      <CandidateDetailPanel 
        candidate={selectedCandidate}
        isOpen={detailPanelOpen}
        onClose={() => setDetailPanelOpen(false)}
        candidateStatuses={candidateStatuses}
        setCandidateStatuses={setCandidateStatuses}
        setToast={setToast}
        starredCandidates={starredCandidates}
        setStarredCandidates={setStarredCandidates}
      />

      {/* SCROLL TO TOP FLOATING BUTTON */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, y: 15, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.8 }}
            onClick={scrollToTop}
            className="fixed bottom-6 left-6 z-40 p-3 rounded-xl bg-white dark:bg-[#1C1B19] text-[#0D9488] dark:text-teal-400 border border-slate-200/60 dark:border-slate-850/10 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
            title="Scroll to Top"
          >
            <ArrowUp className="w-4.5 h-4.5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* TOAST NOTIFICATION CORNER SYSTEM */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-slate-900 text-white dark:bg-[#F4F6F8] dark:text-slate-900 text-xs font-mono font-bold tracking-wide shadow-xl flex items-center gap-2.5 animate-fade-in border border-slate-850/10">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
          <span>{toast}</span>
        </div>
      )}

    </div>
  );
}

export default App;
