'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LogOut, ChevronDown, Menu, X, Globe, Sparkles, Bell } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSelector } from './LanguageSelector';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../lib/LanguageContext';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('');
  const [acceptedCount, setAcceptedCount] = useState(0);
  const [acceptedBookingIds, setAcceptedBookingIds] = useState<string[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
    setUserRole(localStorage.getItem('userRole') || '');

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || userRole !== 'STUDENT') {
      setAcceptedCount(0);
      return;
    }

    let active = true;
    const fetchAcceptedBookings = async () => {
      try {
        const res = await fetch('http://localhost:3001/api/bookings/my', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        const accepted = Array.isArray(data.data)
          ? data.data.filter((booking: any) => booking.status === 'ACCEPTED')
          : [];
        const seen: string[] = JSON.parse(localStorage.getItem('seenAcceptedBookingIds') || '[]');
        const newIds = accepted.map((booking: any) => booking.id).filter((id: string) => !seen.includes(id));
        if (active) {
          setAcceptedCount(newIds.length);
          setAcceptedBookingIds(newIds);
        }
      } catch (err) {
        // ignore errors silently
      }
    };

    fetchAcceptedBookings();
    const intervalId = window.setInterval(fetchAcceptedBookings, 15000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [userRole]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    window.location.href = '/login';
  };

  const navLinks = [
    { name: t('findTutors'), href: '/search' },
    { name: t('subjects'), href: '/search', hasDropdown: true },
    { name: t('howItWorks'), href: '/#how-it-works' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'bg-[#0b0c10]/80 backdrop-blur-xl border-b border-[#1b2230]/50 py-3 shadow-lg' : 'bg-transparent py-6'
        }`}
    >
      <div className="container mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-3 group select-none">
          <div className="w-11 h-11 bg-[#0ae448] rounded-xl flex items-center justify-center shadow-lg shadow-[#0ae448]/20 group-hover:rotate-3 transition-all duration-300">
            <span className="text-[#0b0c10] font-black text-2xl">R</span>
          </div>
          <span className="text-xl font-black text-white tracking-tighter group-hover:text-[#0ae448] transition-colors">Repetim</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8 select-none">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-[#0ae448] tracking-widest uppercase transition-colors duration-300"
            >
              {link.name}
              {link.hasDropdown && <ChevronDown className="w-3 h-3" />}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <LanguageSelector />
          <ThemeToggle />

          <div className="hidden sm:flex items-center gap-3">
            {isLoggedIn ? (
              <>
                <Link
                  href="/notifications"
                  className="relative text-xs font-black text-slate-300 px-4 py-2 hover:bg-[#121621] hover:text-[#0ae448] rounded-xl transition-all tracking-widest uppercase"
                >
                  Notifications
                </Link>
                <Link
                  href="/dashboard"

                  onClick={() => {
                    const seen: string[] = JSON.parse(localStorage.getItem('seenAcceptedBookingIds') || '[]');
                    localStorage.setItem('seenAcceptedBookingIds', JSON.stringify(Array.from(new Set([...seen, ...acceptedBookingIds]))));
                    setAcceptedCount(0);
                  }}
                  className="relative text-xs font-black text-slate-300 px-4 py-2 hover:bg-[#121621] hover:text-[#0ae448] rounded-xl transition-all tracking-widest uppercase"
                >
                  {t('dashboard')}
                  {acceptedCount > 0 && (
                    <span className="absolute -top-2 -right-2 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-emerald-400 text-[10px] font-black text-black px-1.5">
                      {acceptedCount}
                    </span>
                  )}
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-black hover:bg-rose-500 hover:text-white transition-all shadow-sm tracking-widest uppercase"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="text-white text-xs font-black px-5 py-3 hover:text-[#0ae448] transition-all tracking-widest uppercase"
                >
                  {t('signIn')}
                </Link>
                <Link
                  href="/signup"
                  className="bg-[#0ae448] text-[#0e1015] text-xs font-black px-6 py-3.5 rounded-xl hover:brightness-110 transition-all shadow-xl shadow-[#0ae448]/20 tracking-widest uppercase"
                >
                  {t('signUp')}
                </Link>
              </div>
            )}
          </div>

          <button className="lg:hidden p-2 text-white" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#0e1015] border-b border-[#1b2230]/50 overflow-hidden"
          >
            <div className="container mx-auto px-6 py-8 flex flex-col gap-6">
              <ThemeToggle />
              {navLinks.map((link) => (
                <Link key={link.name} href={link.href} className="text-sm font-bold text-slate-400 hover:text-[#0ae448] uppercase tracking-widest">{link.name}</Link>
              ))}
              <hr className="border-[#1b2230]/50" />
              {isLoggedIn ? (
                <button onClick={handleLogout} className="flex items-center gap-2 text-rose-400 font-bold tracking-widest uppercase"><LogOut /> Logout</button>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link href="/login" className="text-[#0ae448] font-bold tracking-widest uppercase">{t('signIn')}</Link>
                  <Link href="/signup" className="text-white font-bold hover:text-[#0ae448] transition-colors tracking-widest uppercase">{t('signUp')}</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
