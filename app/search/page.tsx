'use client';
import { useState, useEffect, useMemo } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Filter, ChevronDown, X, SlidersHorizontal, Search, Zap, Sparkles } from 'lucide-react';
import SearchTeacherCard from '../components/SearchTeacherCard';
import { Teacher } from '../lib/types/teacher';
import { useLanguage } from '../lib/LanguageContext';
import { TranslationKey } from '../lib/translations';

export default function SearchPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([10, 200]);
  const [lessonFormat, setLessonFormat] = useState<'online' | 'offline' | 'both'>('both');
  const [availability, setAvailability] = useState<string>('');
  const [sortBy, setSortBy] = useState<'rating' | 'price-low' | 'price-high'>('rating');
  const { t } = useLanguage();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const query = params.get('search');
      if (query) setSearchQuery(query);
    }

    const getTeachers = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('http://localhost:3001/api/teachers');
        const result = await response.json();
        setTeachers(Array.isArray(result) ? result : result.data || []);
      } catch (error) {
        console.error("Failed to fetch teachers:", error);
      } finally {
        setIsLoading(false);
      }
    };
    getTeachers();
  }, []);

  const filteredTeachers = useMemo(() => {
    let result = [...teachers];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t => t.name.toLowerCase().includes(q) || t.specialty.toLowerCase().includes(q));
    }
    if (selectedSubjects.length > 0) {
      result = result.filter(t => selectedSubjects.includes(t.specialty));
    }
    result = result.filter(t => t.hourlyRate >= priceRange[0] && t.hourlyRate <= priceRange[1]);
    if (lessonFormat === 'online') result = result.filter(t => t.isOnline);
    if (lessonFormat === 'offline') result = result.filter(t => t.isOffline);
    if (availability) {
      result = result.filter(t => t.availability === availability);
    }
    if (sortBy === 'price-low') result.sort((a, b) => a.hourlyRate - b.hourlyRate);
    if (sortBy === 'price-high') result.sort((a, b) => b.hourlyRate - a.hourlyRate);
    return result;
  }, [teachers, searchQuery, selectedSubjects, priceRange, lessonFormat, availability, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredTeachers.length / 4));
  const paginatedTeachers = filteredTeachers.slice((currentPage - 1) * 4, currentPage * 4);
  const subjects = ['Mathematics', 'Physics', 'Chemistry', 'English', 'Programming', 'Business'];

  const toggleSubject = (sub: string) => {
    setSelectedSubjects(prev => prev.includes(sub) ? prev.filter(s => s !== sub) : [...prev, sub]);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-[#0d0f14] text-[#f5f6f8] font-sans antialiased relative max-w-[100vw] overflow-x-clip select-none">
      {/* Handcrafted SVG Grain Overlays for Premium Depth */}
      <svg className="fixed inset-0 w-full h-full pointer-events-none opacity-[0.16] mix-blend-soft-light z-50">
        <filter id="noiseFilter">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="4" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noiseFilter)" />
      </svg>

      <Header />

      <main className="pt-44 pb-32 flex-1 relative z-10">
        <div className="container mx-auto px-8 md:px-16">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16 select-none border-b border-slate-900/40 pb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span className="font-mono text-[10px] font-bold text-emerald-400 uppercase tracking-widest leading-none">Global Network</span>
              </div>
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-2 select-none text-[#fbfbfc]">
                Search Directory
              </h1>
              <p className="font-sans text-slate-400 font-medium text-sm select-none max-w-md">Find bespoke learning modules custom-tailored to your goals.</p>
            </div>
            
            <div className="relative max-w-sm w-full select-none">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 select-none" />
              <input 
                type="text" 
                placeholder={t('searchPlaceholder' as TranslationKey)} 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)} 
                className="w-full pl-12 pr-4 py-3.5 bg-[#12151c]/60 border-l border-slate-800/40 text-[#f5f6f8] text-sm focus:border-l-emerald-500/50 outline-none transition-all font-sans select-none tracking-tight" 
              />
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-16">
            <aside className="w-full lg:w-72 flex-shrink-0">
              <div className="sticky top-28 bg-[#12151c]/60 border-l border-slate-800/40 p-8 space-y-10 select-none">
                <div>
                  <h3 className="font-serif text-2xl font-bold text-[#fbfbfc] mb-6">{t('filters' as TranslationKey)}</h3>
                  <div className="space-y-8">
                    <div>
                      <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-4">{t('subjects' as TranslationKey)}</p>
                      <div className="space-y-3">
                        {subjects.map((sub) => (
                          <label key={sub} className="flex items-center gap-3 cursor-pointer group">
                            <input 
                              type="checkbox" 
                              checked={selectedSubjects.includes(sub)} 
                              onChange={() => toggleSubject(sub)} 
                              className="w-4 h-4 border-slate-800 bg-[#0d0f14] text-emerald-400 accent-emerald-400 outline-none rounded-none" 
                            />
                            <span className={`font-sans text-sm font-medium tracking-tight transition-colors ${selectedSubjects.includes(sub) ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-300'}`}>{sub}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-4">{t('pricePerHour' as TranslationKey)}</p>
                      <div className="px-1">
                        <input type="range" min="10" max="200" value={priceRange[1]} onChange={(e) => setPriceRange([10, parseInt(e.target.value)])} className="w-full h-1 bg-slate-800 rounded-none appearance-none cursor-pointer accent-emerald-400" />
                        <div className="flex justify-between font-mono text-[10px] font-bold mt-4 select-none">
                          <span className="text-slate-600">$10</span>
                          <span className="text-emerald-400 font-bold">${priceRange[1]}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-4">{t('lessonFormat' as TranslationKey)}</p>
                      <div className="space-y-3">
                        {[{ id: 'online', label: t('online' as TranslationKey) }, { id: 'offline', label: t('offline' as TranslationKey) }, { id: 'both', label: t('both' as TranslationKey) }].map((format) => (
                          <label key={format.id} className="flex items-center gap-3 cursor-pointer group select-none">
                            <div onClick={() => setLessonFormat(format.id as any)} className={`w-4 h-4 border flex items-center justify-center transition-all ${lessonFormat === format.id ? 'border-emerald-400 bg-emerald-400/10' : 'border-slate-800 bg-[#0d0f14]'}`}>
                              {lessonFormat === format.id && <div className="w-1.5 h-1.5 bg-emerald-400" />}
                            </div>
                            <span className={`font-sans text-sm font-medium transition-colors ${lessonFormat === format.id ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-300'}`}>{format.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-4">{t('availability' as TranslationKey)}</p>
                      <div className="grid grid-cols-2 gap-3">
                        {[{ id: 'Morning', label: t('morning' as TranslationKey) }, { id: 'Afternoon', label: t('afternoon' as TranslationKey) }, { id: 'Evening', label: t('evening' as TranslationKey) }, { id: 'Weekend', label: t('weekend' as TranslationKey) }].map((time) => (
                          <button key={time.id} onClick={() => setAvailability(prev => prev === time.id ? '' : time.id)} className={`px-2 py-3 border text-[9px] font-mono font-bold uppercase tracking-wider transition-all ${availability === time.id ? 'bg-emerald-500/10 border-emerald-400 text-emerald-400' : 'bg-[#0d0f14] border-slate-800/40 text-slate-400 hover:border-slate-700'}`}>
                            {time.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            <div className="flex-1">
              <div className="mb-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
                  <h2 className="font-serif text-3xl font-bold text-[#fbfbfc]">
                    {filteredTeachers.length} <span>{t('tutorsAvailable' as TranslationKey)}</span>
                  </h2>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t('sortBy' as TranslationKey)}:</span>
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="bg-transparent text-xs font-mono font-bold text-emerald-400 outline-none cursor-pointer">
                      <option className="bg-[#0d0f14]" value="rating">{t('highestRated' as TranslationKey)}</option>
                      <option className="bg-[#0d0f14]" value="price-low">{t('lowestPrice' as TranslationKey)}</option>
                      <option className="bg-[#0d0f14]" value="price-high">{t('highestPrice' as TranslationKey)}</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-12 select-none">
                {selectedSubjects.map((sub) => (
                  <button key={sub} onClick={() => toggleSubject(sub)} className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider select-none">
                    {sub} <X className="w-3.5 h-3.5" />
                  </button>
                ))}
                {priceRange[1] < 200 && (
                  <button onClick={() => setPriceRange([10, 200])} className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider select-none">
                    {t('under' as TranslationKey)} ${priceRange[1]} <X className="w-3.5 h-3.5" />
                  </button>
                )}
                {selectedSubjects.length > 0 && (
                  <button onClick={() => setSelectedSubjects([])} className="text-emerald-400 font-mono text-[10px] font-bold ml-2 hover:underline uppercase tracking-wider">
                    {t('clearAll' as TranslationKey)}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 min-h-[500px]">
                {isLoading ? (
                  [...Array(4)].map((_, i) => (
                    <div key={i} className="h-[280px] bg-[#12151c]/40 border border-slate-800/30 rounded-none animate-pulse" />
                  ))
                ) : paginatedTeachers.length > 0 ? (
                  paginatedTeachers.map((teacher, index) => (
                    <SearchTeacherCard key={teacher.id} teacher={teacher} index={index} />
                  ))
                ) : (
                  <div className="col-span-full flex flex-col items-center justify-center py-24 text-center select-none border border-slate-900/40 bg-[#12151c]/20">
                    <Search className="w-6 h-6 text-slate-600 mb-4" />
                    <h3 className="font-serif text-2xl font-bold text-[#fbfbfc] mb-2">{t('noTutorsFound' as TranslationKey)}</h3>
                    <p className="text-slate-400 text-sm font-sans">{t('adjustFilters' as TranslationKey)}</p>
                  </div>
                )}
              </div>

              {totalPages > 1 && (
                <div className="mt-20 flex items-center justify-center gap-3 select-none">
                  <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="w-12 h-12 flex items-center justify-center border border-slate-800 hover:border-emerald-500 disabled:opacity-30 transition-all">
                    <ChevronDown className="w-5 h-5 rotate-90" />
                  </button>
                  {[...Array(totalPages)].map((_, i) => (
                    <button key={i} onClick={() => setCurrentPage(i + 1)} className={`w-12 h-12 flex items-center justify-center font-mono text-xs font-bold ${currentPage === i + 1 ? 'bg-[#fbfbfc] text-[#0d0f14]' : 'border border-slate-800 text-slate-400 hover:border-slate-500'}`}>
                      {i + 1}
                    </button>
                  ))}
                  <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="w-12 h-12 flex items-center justify-center border border-slate-800 hover:border-emerald-500 disabled:opacity-30 transition-all">
                    <ChevronDown className="w-5 h-5 -rotate-90" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
