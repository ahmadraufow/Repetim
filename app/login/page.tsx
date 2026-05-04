'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Loader2, AlertCircle, Mail, Lock, CheckCircle2, ArrowRight, Zap, Sparkles, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');

    try {
      console.log('Attempting login for:', email);
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.toLowerCase().trim(), password }),
      });

      const data = await response.json();
      console.log('Login response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Login failed. Please check your credentials.');
      }

      localStorage.setItem('token', data.accessToken);
      localStorage.setItem('userId', data.user.id);
      localStorage.setItem('userRole', data.user.role);
      
      setStatus('success');
      setTimeout(() => {
        if (data.user.role === 'ADMIN') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      }, 1000);
    } catch (err: any) {
      console.error('Login error:', err);
      setStatus('error');
      setErrorMsg(err.message || 'Unable to connect to the server. Please try again later.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0f14] text-[#f5f6f8] font-sans antialiased relative overflow-x-hidden selection:bg-[#0ae448]/30 selection:text-white">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#0ae448]/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[100px]" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] mix-blend-overlay" />
      </div>

      <Header />

      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen pt-24 pb-12 px-6">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-[1100px] grid md:grid-cols-2 gap-12 items-center"
        >
          {/* Brand/Inspiration Side */}
          <div className="hidden md:flex flex-col space-y-8 pr-12 border-r border-slate-800/50">
            <div className="space-y-4">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0ae448]/10 border border-[#0ae448]/20 text-[#0ae448] text-[10px] font-black uppercase tracking-[0.2em]"
              >
                <Sparkles className="w-3 h-3" />
                Evolution of Learning
              </motion.div>
              <h1 className="text-6xl lg:text-7xl font-black tracking-tighter leading-[0.9] text-white">
                Elevate your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0ae448] to-emerald-400 italic">potential.</span>
              </h1>
            </div>
            
            <p className="text-lg text-slate-400 font-medium leading-relaxed max-w-md">
              Step back into your workspace. Access curated insights, world-class mentors, and the tools to redefine your trajectory.
            </p>

            <div className="grid grid-cols-2 gap-6 pt-8">
              {[
                { icon: ShieldCheck, label: 'Secure Access', sub: 'End-to-end encrypted' },
                { icon: Zap, label: 'Instant Sync', sub: 'Real-time updates' }
              ].map((item, i) => (
                <div key={i} className="space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-800/50 flex items-center justify-center border border-slate-700/50">
                    <item.icon className="w-5 h-5 text-[#0ae448]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{item.label}</h4>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Login Form Side */}
          <div className="flex justify-center">
            <div className="w-full max-w-md space-y-8 bg-[#12151c]/40 backdrop-blur-3xl p-10 rounded-[2.5rem] border border-slate-800/50 shadow-2xl relative overflow-hidden group">
              {/* Subtle inner glow */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#0ae448]/5 rounded-full blur-3xl group-hover:bg-[#0ae448]/10 transition-all duration-700" />
              
              <div className="relative z-10">
                <div className="mb-10">
                  <h2 className="text-3xl font-black text-white tracking-tight mb-2">Welcome Back</h2>
                  <p className="text-sm text-slate-400 font-medium">Enter your credentials to continue</p>
                </div>

                <AnimatePresence mode="wait">
                  {status === 'error' && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-8 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-3"
                    >
                      <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-xs font-black text-rose-400 uppercase tracking-widest">Authentication Error</p>
                        <p className="text-sm text-rose-200/80 font-medium leading-snug">{errorMsg}</p>
                      </div>
                    </motion.div>
                  )}

                  {status === 'success' && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mb-8 p-4 bg-[#0ae448]/10 border border-[#0ae448]/20 rounded-2xl flex items-center gap-3"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#0ae448]" />
                      <p className="text-sm font-bold text-[#0ae448]">Identity Verified. Redirecting...</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <form onSubmit={handleLogin} className="space-y-6">
                  <div className="space-y-2 group/input">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 group-focus-within/input:text-[#0ae448] transition-colors">
                      Email Identity
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within/input:text-[#0ae448] transition-colors" />
                      <input 
                        type="email" 
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full pl-14 pr-6 py-5 rounded-2xl bg-[#0d0f14]/50 border border-slate-800 focus:border-[#0ae448]/50 focus:bg-[#0d0f14] outline-none transition-all text-white font-medium text-sm placeholder:text-slate-700"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 group/input">
                    <div className="flex items-center justify-between px-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] group-focus-within/input:text-[#0ae448] transition-colors">
                        Security Key
                      </label>
                      <Link href="#" className="text-[10px] font-black text-[#0ae448]/60 hover:text-[#0ae448] uppercase tracking-widest transition-colors">
                        Forgot Key?
                      </Link>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within/input:text-[#0ae448] transition-colors" />
                      <input 
                        type="password" 
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-14 pr-6 py-5 rounded-2xl bg-[#0d0f14]/50 border border-slate-800 focus:border-[#0ae448]/50 focus:bg-[#0d0f14] outline-none transition-all text-white font-medium text-sm placeholder:text-slate-700"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full relative group/btn overflow-hidden rounded-2xl transition-all active:scale-[0.98] disabled:opacity-70"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0ae448] to-emerald-400 group-hover/btn:brightness-110 transition-all" />
                    <div className="relative flex items-center justify-center gap-3 py-5 px-6">
                      {status === 'loading' ? (
                        <Loader2 className="w-5 h-5 animate-spin text-[#0d0f14]" />
                      ) : (
                        <>
                          <span className="text-[#0d0f14] font-black uppercase tracking-widest text-xs">Authorize Entry</span>
                          <ArrowRight className="w-4 h-4 text-[#0d0f14] group-hover/btn:translate-x-1 transition-transform" />
                        </>
                      )}
                    </div>
                  </button>

                  <div className="pt-6 text-center">
                    <p className="text-xs font-medium text-slate-500">
                      New to the platform?{' '}
                      <Link href="/signup" className="text-[#0ae448] font-black hover:underline underline-offset-4 transition-all">
                        Create Account
                      </Link>
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
