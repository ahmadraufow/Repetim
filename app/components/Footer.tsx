'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Globe, MessageSquare, Share2, Mail, Info, ArrowUp } from 'lucide-react';

export default function Footer() {
  const [showFloat, setShowFloat] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowFloat(true);
      } else {
        setShowFloat(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0b0c10] border-t border-[#1b2230]/50 pt-20 pb-10 select-none">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-6 select-none group">
              <img src="/Снимок_экрана_2026-05-03_134833-removebg-preview.png" alt="Repetim Logo" className="w-14 h-14 object-contain transition-all duration-300 group-hover:scale-105 select-none" />
              <span className="text-2xl font-black text-foreground hover:text-[#0ae448] transition-colors select-none">Repetim</span>
            </Link>
            <p className="text-foreground/70 text-sm leading-relaxed max-w-xs mb-8 font-medium select-none">
              Connecting students with elite tutors through video-driven insights. Learning reimagined for the modern world.
            </p>
            <div className="flex gap-4 select-none">
              {[Globe, MessageSquare, Share2].map((Icon, i) => (
                <div key={i} className="w-9 h-9 rounded-full bg-[#1b2230]/50 border border-[#1b2230] flex items-center justify-center text-slate-400 hover:bg-[#0ae448] hover:text-[#0b0c10] hover:border-[#0ae448] transition-all cursor-pointer select-none">
                  <Icon className="w-4 h-4" />
                </div>
              ))}
            </div>
          </div>

          <div className="select-none">
            <h4 className="font-black uppercase tracking-widest text-foreground text-xs mb-6 select-none">For Students</h4>
            <ul className="space-y-4 text-xs font-bold text-foreground/80 select-none">
              <li><Link href="/search" className="hover:text-[#0ae448] transition-colors select-none">Find a Tutor</Link></li>
              <li><Link href="/search" className="hover:text-[#0ae448] transition-colors select-none">Subjects</Link></li>
              <li><Link href="#" className="hover:text-[#0ae448] transition-colors select-none">Help Center</Link></li>
            </ul>
          </div>

          <div className="select-none">
            <h4 className="font-black uppercase tracking-widest text-foreground text-xs mb-6 select-none">For Tutors</h4>
            <ul className="space-y-4 text-xs font-bold text-foreground/80 select-none">
              <li><Link href="/signup" className="hover:text-[#0ae448] transition-colors select-none">Become a Tutor</Link></li>
              <li><Link href="#" className="hover:text-[#0ae448] transition-colors select-none">Tutor Guidelines</Link></li>
              <li><Link href="#" className="hover:text-[#0ae448] transition-colors select-none">Resources</Link></li>
            </ul>
          </div>

          <div className="select-none">
            <h4 className="font-black uppercase tracking-widest text-foreground text-xs mb-6 select-none">Legal</h4>
            <ul className="space-y-4 text-xs font-bold text-foreground/80 select-none">
              <li><Link href="#" className="hover:text-[#0ae448] transition-colors select-none">Privacy Policy</Link></li>
              <li><Link href="#" className="hover:text-[#0ae448] transition-colors select-none">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[#1b2230]/50 flex flex-col md:flex-row justify-between items-center gap-4 select-none">
          <p className="text-slate-500 text-[10px] font-bold select-none">© 2026 The Ethereal EdTech. Driven by high-performance Animation concepts.</p>
          <button
            onClick={handleScrollToTop}
            className="flex items-center gap-2 bg-[#0ae448]/10 hover:bg-[#0ae448] border border-[#0ae448]/20 hover:border-[#0ae448] text-[#0ae448] hover:text-[#0b0c10] px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all cursor-pointer shadow-lg hover:shadow-[#0ae448]/15 select-none"
          >
            Auto Scroll Up <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* FIXED FLOATING ACTION SCROLL TO TOP ICON */}
      {showFloat && (
        <button
          onClick={handleScrollToTop}
          className="fixed bottom-8 right-8 z-50 bg-[#0ae448]/20 hover:bg-[#0ae448] backdrop-blur-md text-[#0ae448] hover:text-[#0b0c10] border border-[#0ae448]/30 hover:border-[#0ae448] p-4 rounded-full shadow-2xl hover:scale-110 cursor-pointer flex items-center justify-center select-none transition-all duration-300 animate-bounce"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

    </footer>
  );
}
