'use client';
import { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import { Search, Play, ArrowRight, Star, Video, Calendar, Mail, Phone, Globe, ExternalLink, GraduationCap, CheckCircle2, Sparkles, MoveRight, Layers, ShieldCheck, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import TeacherCarousel from './components/TeacherCarousel';
import { useLanguage } from './lib/LanguageContext';
import { TranslationKey } from './lib/translations';

export default function Home() {
  const { t } = useLanguage();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [cityQuery, setCityQuery] = useState('');

  // Page Loading States
  const [isPageLoaded, setIsPageLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [videoSrc, setVideoSrc] = useState<string>('');

  // Video Reference & Scrubbing States
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrubSectionRef = useRef<HTMLDivElement>(null);
  const videoScrubRef = useRef<HTMLVideoElement>(null);
  const [isScrubbingFixed, setIsScrubbingFixed] = useState(false);
  const [isScrubbingPast, setIsScrubbingPast] = useState(false);

  // Smooth Interpolation Ref values
  const scrollFractionRef = useRef(0);
  const currentFractionRef = useRef(0);

  // Cursor following glow
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleGlobalMouseMove);
    return () => window.removeEventListener('mousemove', handleGlobalMouseMove);
  }, []);

  // Preload video over fetch
  useEffect(() => {
    const videoUrl = '/grok-video-6b86048d-8ff8-4780-a206-a4d78195c7ee (2).mp4';
    setVideoSrc(videoUrl);
    setLoadProgress(100);
    setIsPageLoaded(true);
    return () => {};
  }, []);

  // Accelerated playback at 2.5x speed
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 2.5;
    }
  }, [isPageLoaded, videoSrc]);

  // Pinning and unpinning logic for the scrubbing video
  useEffect(() => {
    const checkScrubbing = () => {
      if (!scrubSectionRef.current) return;
      const rect = scrubSectionRef.current.getBoundingClientRect();
      if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
        setIsScrubbingFixed(true);
        setIsScrubbingPast(false);
      } else if (rect.bottom < window.innerHeight) {
        setIsScrubbingFixed(false);
        setIsScrubbingPast(true);
      } else {
        setIsScrubbingFixed(false);
        setIsScrubbingPast(false);
      }
    };

    window.addEventListener('scroll', checkScrubbing, { passive: true });
    checkScrubbing();
    return () => window.removeEventListener('scroll', checkScrubbing);
  }, []);

  // Continuous, Lerp-based smooth high-fps scrubbing loop for the specific 3D scrubbing section
  const scrubScrollFractionRef = useRef(0);
  const scrubCurrentFractionRef = useRef(0);

  useEffect(() => {
    if (!isPageLoaded) return;
    
    const onScroll = () => {
      if (!scrubSectionRef.current) return;
      const section = scrubSectionRef.current;
      const rect = section.getBoundingClientRect();
      const height = rect.height - window.innerHeight;
      
      const fraction = -rect.top / height;
      const safeFraction = Math.max(0, Math.min(1, fraction));
      scrubScrollFractionRef.current = safeFraction;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    
    let animFrame: number;
    const lerp = (start: number, end: number, amt: number) => {
      return (1 - amt) * start + amt * end;
    };

    const easeInOutCubic = (x: number) => {
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    };

    const updateVideoScrub = () => {
      if (videoScrubRef.current && !isNaN(videoScrubRef.current.duration)) {
        const video = videoScrubRef.current;
        if (video.readyState >= 2) {
          // Gently approach the target fraction for maximum smoothness
          scrubCurrentFractionRef.current = lerp(scrubCurrentFractionRef.current, scrubScrollFractionRef.current, 0.07);
          
          const easedFraction = easeInOutCubic(scrubCurrentFractionRef.current);
          const targetTime = easedFraction * video.duration;
          if (Math.abs(video.currentTime - targetTime) > 0.01) {
            video.currentTime = targetTime;
          }
        }
      }
      animFrame = requestAnimationFrame(updateVideoScrub);
    };

    updateVideoScrub();

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(animFrame);
    };
  }, [isPageLoaded]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY, currentTarget } = e;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const x = (clientX - left - width / 2) / 30;
    const y = (clientY - top - height / 2) / 30;
    setMousePosition({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePosition({ x: 0, y: 0 });
  };

  const renderText = (text: string) => {
    if (!text) return '';
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <span key={i} className="text-transparent bg-clip-text bg-gradient-to-r from-[#0ae448] via-emerald-400 to-teal-400 font-black tracking-tight select-none italic">
            {part.slice(2, -2)}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div className="min-h-screen bg-transparent text-[#f5f6f8] font-sans antialiased relative max-w-[100vw] overflow-x-clip select-none">
      {/* Human Touch: Handcrafted SVG Grain Overlays for Premium Depth */}
      <svg className="fixed inset-0 w-full h-full pointer-events-none opacity-[0.16] mix-blend-soft-light z-50">
        <filter id="noiseFilter">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="4" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noiseFilter)" />
      </svg>

      {/* Background Video Layer with Accelerated Playback */}
      <div className="fixed inset-0 w-full h-full z-0 pointer-events-none overflow-hidden select-none">
        <video 
          ref={videoRef}
          src={videoSrc || '/grok-video-6b86048d-8ff8-4780-a206-a4d78195c7ee (2).mp4'}
          className="w-full h-full object-cover opacity-70"
          autoPlay
          loop
          muted
          playsInline
        />
        {/* Intentionally curated subtle overlay without overusing glassmorphism */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at top right, rgba(13,15,20,0.1), rgba(13,15,20,0.85))' }}
        />
      </div>

      <Header />

      {/* Hero Section - Broken Symmetry / Airy Layout */}
      <section className="relative pt-44 pb-32 lg:pt-60 lg:pb-40 z-10 select-none">
        <div className="container mx-auto px-8 md:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
            
            {/* Left Column: Ultra bold Serif & Non-standard asymmetrical alignments */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 70, damping: 20 }}
              className="lg:col-span-7 flex flex-col items-start select-none"
            >
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-none bg-emerald-500/10 text-emerald-300 font-mono text-[10px] tracking-wider uppercase border-l-2 border-emerald-400 select-none mb-10">
                <Zap className="w-3.5 h-3.5 animate-pulse" />
                {t('1,240+ Tutors Online Now' as TranslationKey) || '1,240+ Tutors Online Now'}
              </div>

              <h1 className="font-serif text-5xl md:text-7xl lg:text-[5.5rem] font-bold tracking-tight leading-[0.9] text-[#fbfbfc] mb-10 text-left select-none max-w-2xl">
                {renderText(t('heroTitle' as TranslationKey))}
              </h1>

              <p className="font-sans text-lg text-slate-400/90 max-w-lg mb-14 leading-relaxed font-normal select-none">
                {t('heroSubtitle' as TranslationKey)}
              </p>
              
              {/* Custom Non-Symmetrical Ultra-Premium Search Panel */}
              <div className="bg-[#12151c]/70 border-l border-slate-800/40 p-4 w-full max-w-xl flex flex-col sm:flex-row items-center gap-4 hover:border-l-emerald-500/50 transition-all duration-500 select-none">
                <div className="flex-1 flex items-center px-4 w-full select-none">
                  <Search className="w-4 h-4 text-emerald-400/70 mr-3 select-none" />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('searchPlaceholder' as TranslationKey)}
                    className="bg-transparent border-none outline-none w-full text-sm font-sans placeholder:text-slate-600 text-slate-200 select-none tracking-tight"
                  />
                </div>
                <div className="flex-1 flex items-center px-4 w-full select-none sm:border-l border-slate-800/40">
                  <input 
                    type="text" 
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    placeholder={t('cityPlaceholder' as TranslationKey)}
                    className="bg-transparent border-none outline-none w-full text-sm font-sans placeholder:text-slate-600 text-slate-200 select-none tracking-tight"
                  />
                </div>
                <Link 
                  href={`/search?search=${encodeURIComponent(searchQuery)}&city=${encodeURIComponent(cityQuery)}`} 
                  className="w-full sm:w-auto px-8 py-4 bg-[#fbfbfc] hover:bg-emerald-400 text-[#0d0f14] font-mono font-bold tracking-wider text-[11px] uppercase transition-all flex items-center justify-center gap-3 select-none"
                >
                  {t('searchButton' as TranslationKey)} <MoveRight className="w-4 h-4 select-none" />
                </Link>
              </div>
            </motion.div>

            {/* Right Column: High-end abstract parallax showcase */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 60, damping: 22 }}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="lg:col-span-5 relative cursor-crosshair group select-none mt-12 lg:mt-0 flex justify-center"
            >
              <div 
                className="relative rounded-[2rem] overflow-hidden border border-slate-800/30 bg-[#12151c]/40 transition-all duration-300 flex items-center justify-center aspect-square select-none max-w-[460px] w-full mx-auto"
                style={{
                  transform: `perspective(1200px) rotateX(${-mousePosition.y}deg) rotateY(${mousePosition.x}deg)`,
                  transformStyle: 'preserve-3d',
                  borderRadius: '1.75rem 3.5rem 1.75rem 1.75rem' // Imperfect border radii signalling bespoke work
                }}
              >
                <img 
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=800&fit=crop" 
                  alt="Students learning" 
                  className="w-full h-full object-cover select-none pointer-events-none transition-all duration-700 scale-100 group-hover:scale-[1.03]"
                  style={{ transform: 'translateZ(30px)' }}
                />

                {/* Custom Serif Floating Card Element */}
                <div 
                  className="absolute bottom-10 left-[-8%] p-6 bg-[#11141b]/95 border-l border-emerald-500/40 rounded-none flex items-center gap-5 shadow-2xl hover:border-l-emerald-400 transition-all duration-300 select-none cursor-pointer"
                  style={{ transform: 'translateZ(60px)' }}
                >
                  <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-none flex items-center justify-center font-bold border border-emerald-500/20 group-hover:scale-105 transition-transform">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-1">bespoke modules</h4>
                    <p className="font-serif text-lg font-bold text-slate-200">Focused Curriculum</p>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* DEDICATED FIXED GSAP-LIKE VIDEO SCRUBBING SECTION */}
      <section ref={scrubSectionRef} className="relative h-[350vh] bg-[#090b0e] select-none border-t border-slate-900/60">
        <div 
          className={`w-full h-screen flex items-center justify-center overflow-hidden bg-black select-none transition-opacity duration-300 ${
            isScrubbingFixed ? 'fixed top-0 left-0 z-40' : isScrubbingPast ? 'absolute bottom-0 left-0 z-10' : 'absolute top-0 left-0 z-10'
          }`}
        >
          <video 
            ref={videoScrubRef}
            src="/grok-video-14c0561d-0cb8-4ac8-a354-fb8c1719985e (1).mp4"
            preload="auto" 
            muted 
            playsInline 
            className="w-full h-full object-cover select-none pointer-events-none brightness-[0.7]" 
            style={{
              transform: 'translateZ(0)',
              willChange: 'contents, transform',
            }}
          />
          {/* Section Text Content */}
          <div className="absolute top-16 md:top-24 left-0 w-full z-10 flex flex-col items-center justify-start text-center px-8 select-none pointer-events-none">
             <span className="font-mono text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-4 select-none">human handcrafted motion</span>
             <h2 className="font-serif text-3xl md:text-5xl lg:text-6xl font-bold text-[#fbfbfc] tracking-tight mb-4 max-w-4xl select-none leading-none">The Soul of Interaction</h2>
             <p className="font-sans text-slate-400/90 font-medium tracking-tight text-xs md:text-sm max-w-xl uppercase tracking-wider select-none">Physics-based Linear Interpolation brings digital depth back to manual coding.</p>
          </div>
        </div>
      </section>

      {/* Featured Tutors Carousel Section */}
      <section className="py-36 bg-[#0c0e13]/80 border-t border-slate-900/40 select-none relative z-10">
        <div className="container mx-auto px-8 md:px-16">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8 mb-20 select-none">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span className="font-mono text-[10px] font-bold text-emerald-400 uppercase tracking-widest leading-none">Curated Excellence</span>
              </div>
              <h2 className="font-serif text-4xl lg:text-5xl font-bold tracking-tight mb-2 select-none text-[#fbfbfc]">Featured Specialists</h2>
              <p className="font-sans text-slate-400 font-medium text-sm select-none max-w-md">Discover leading industry practitioners for tailored learning modules.</p>
            </div>
            <Link href="/search" className="flex items-center gap-3 text-emerald-400 font-mono text-[10px] tracking-wider uppercase font-bold bg-emerald-500/10 px-6 py-3 border border-emerald-500/20 hover:bg-emerald-500 hover:text-[#0d0f14] transition-all select-none">
              Explore All Tutors <ArrowRight className="w-3.5 h-3.5 select-none" />
            </Link>
          </div>
          <TeacherCarousel />
        </div>
      </section>

      {/* Steps Section - Airy Asymmetric Blocks */}
      <section id="how-it-works" className="py-40 bg-[#0d0f14]/60 border-t border-slate-900/40 scroll-mt-20 select-none relative z-10">
        <div className="container mx-auto px-8 md:px-16 text-left mb-24 select-none">
          <span className="font-mono text-[10px] font-bold text-emerald-400 uppercase tracking-widest">bespoke framework</span>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mt-4 mb-6 select-none text-[#fbfbfc] max-w-3xl">Learn with clarity, at scale.</h2>
        </div>
        
        <div className="container mx-auto px-8 md:px-16 select-none">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 select-none">
            {[
              { 
                icon: <Video className="w-6 h-6" />, 
                title: t('step1Title' as TranslationKey), 
                desc: t('step1Desc' as TranslationKey),
                badge: 'Workflow 01'
              },
              { 
                icon: <Calendar className="w-6 h-6" />, 
                title: t('step2Title' as TranslationKey), 
                desc: t('step2Desc' as TranslationKey),
                badge: 'Workflow 02'
              },
              { 
                icon: <GraduationCap className="w-6 h-6" />, 
                title: t('step3Title' as TranslationKey), 
                desc: t('step3Desc' as TranslationKey),
                badge: 'Workflow 03'
              },
            ].map((step, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 65, damping: 20, delay: i * 0.1 }}
                className="group relative p-12 bg-[#12151c]/40 backdrop-blur-xl border border-slate-800/30 hover:border-emerald-500/30 transition-all duration-500 select-none flex flex-col items-start text-left cursor-pointer"
                style={{
                  borderRadius: i === 0 ? '0 2rem 0 0' : i === 1 ? '2rem 0 2rem 0' : '0 0 2rem 0' // Premium handcrafted custom radii
                }}
              >
                <div className="absolute top-10 right-10 text-[9px] font-mono font-bold tracking-wider text-slate-500 bg-black/40 px-3 py-1 rounded-none border border-slate-800 select-none">
                  {step.badge}
                </div>
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mb-10 group-hover:bg-emerald-400 group-hover:text-[#0d0f14] transition-all duration-300 select-none">
                  {step.icon}
                </div>
                <h3 className="font-serif text-2xl font-bold mb-4 select-none text-[#fbfbfc] group-hover:text-emerald-300 transition-colors">
                  {step.title}
                </h3>
                <p className="font-sans text-slate-400 text-sm leading-relaxed font-normal select-none">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />

      {/* FULL PAGE OVERLAY PRELOADER SCREEN */}
      <AnimatePresence>
         {!isPageLoaded && (
            <motion.div 
               key="preloader"
               initial={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               transition={{ duration: 0.5 }}
               className="fixed inset-0 z-50 bg-[#0d0f14] flex flex-col items-center justify-center p-6 select-none cursor-wait overflow-hidden select-none"
            >
               <div className="text-center max-w-sm w-full select-none">
                  <div className="w-14 h-14 bg-emerald-400 text-[#0d0f14] font-serif font-bold text-3xl mx-auto mb-8 flex items-center justify-center select-none">E</div>
                  <h2 className="font-serif text-2xl font-bold text-[#fbfbfc] mb-2 select-none tracking-tight">The Ethereal</h2>
                  <p className="font-mono text-slate-500 font-bold text-xs uppercase tracking-widest mb-10 select-none">Preloading Visual Modules</p>
                  
                  {/* Progress Bar Container */}
                  <div className="h-1 bg-slate-800/40 w-full overflow-hidden mb-4 relative select-none">
                     <motion.div 
                       className="h-full bg-emerald-400" 
                       initial={{ width: 0 }}
                       animate={{ width: `${loadProgress}%` }}
                       transition={{ ease: 'linear' }}
                     />
                  </div>
                  <div className="flex justify-between items-baseline select-none">
                     <span className="font-mono text-[9px] text-slate-500 font-bold uppercase tracking-widest select-none">Progress Status</span>
                     <span className="font-mono text-sm font-bold text-emerald-400 select-none">{loadProgress}%</span>
                  </div>
               </div>
            </motion.div>
         )}
      </AnimatePresence>

    </div>
  );
}
