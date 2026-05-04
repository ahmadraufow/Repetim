'use client';
import { useState } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lock, 
  Mail, 
  Loader2, 
  ShieldCheck, 
  ArrowRight,
  AlertCircle,
  Zap,
  Sparkles,
  Fingerprint
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');

    try {
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.toLowerCase().trim(), password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Invalid administrative credentials');
      }

      if (data.user.role !== 'ADMIN') {
        throw new Error('Administrative privileges required for this portal.');
      }

      localStorage.setItem('token', data.accessToken);
      localStorage.setItem('userId', data.user.id);
      localStorage.setItem('userRole', 'ADMIN');
      
      setStatus('success');
      setTimeout(() => router.push('/admin'), 1000);
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMsg(err.message || 'System error. Please contact infrastructure.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0f14] text-[#f5f6f8] font-sans antialiased relative overflow-x-hidden selection:bg-rose-500/30 selection:text-white">
      {/* Background FX */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-rose-500/5 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-slate-500/5 rounded-full blur-[100px]" />
      </div>

      <Header />

      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen pt-24 pb-12 px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="w-full max-w-[1000px] grid md:grid-cols-2 gap-0 items-stretch bg-[#12151c]/40 backdrop-blur-3xl rounded-[2.5rem] border border-slate-800/50 shadow-2xl overflow-hidden"
        >
          {/* Admin Context Panel */}
          <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-[#12151c] to-[#0d0f14] border-r border-slate-800/50 relative">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.05]" />
            
            <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-black uppercase tracking-widest">
                  <ShieldCheck className="w-3 h-3" />
                  Restricted Zone
                </div>
                <h1 className="text-5xl font-black text-white tracking-tighter leading-none">
                  Core <br /> <span className="text-slate-500 italic">Terminal.</span>
                </h1>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed font-medium">
                Welcome to the Repetim administrative control center. Please verify your identity to access system-wide configurations and oversight.
              </p>
            </div>

            <div className="relative z-10 pt-12">
               <div className="flex items-center gap-4 text-slate-600">
                  <Fingerprint className="w-8 h-8 opacity-20" />
                  <div className="text-[10px] font-black uppercase tracking-[0.2em]">Secure Entry Required</div>
               </div>
            </div>
          </div>

          {/* Form Panel */}
          <div className="p-10 md:p-14 flex flex-col justify-center">
            <div className="mb-10">
              <h2 className="text-2xl font-black text-white tracking-tight mb-2">Admin Identity</h2>
              <p className="text-xs text-slate-500 font-medium tracking-wide">Enter your authorized credentials</p>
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
                    <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest">Access Denied</p>
                    <p className="text-xs text-rose-200/70 font-medium">{errorMsg}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2 group/input">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 group-focus-within/input:text-rose-400 transition-colors">Admin Email</label>
                <div className="relative">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within/input:text-rose-400 transition-colors" />
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@repetim.com"
                    className="w-full pl-12 pr-6 py-4 rounded-2xl bg-[#0d0f14]/50 border border-slate-800 focus:border-rose-500/50 outline-none transition-all text-white font-medium text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2 group/input">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 group-focus-within/input:text-rose-400 transition-colors">Security Key</label>
                <div className="relative">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within/input:text-rose-400 transition-colors" />
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-6 py-4 rounded-2xl bg-[#0d0f14]/50 border border-slate-800 focus:border-rose-500/50 outline-none transition-all text-white font-medium text-sm"
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={status === 'loading'}
                className="w-full relative group/btn overflow-hidden rounded-2xl transition-all active:scale-[0.98] disabled:opacity-70 mt-8"
              >
                <div className="absolute inset-0 bg-white group-hover/btn:bg-rose-500 transition-colors duration-300" />
                <div className="relative flex items-center justify-center gap-3 py-4 px-6">
                  {status === 'loading' ? (
                    <Loader2 className="w-5 h-5 animate-spin text-[#0d0f14]" />
                  ) : (
                    <>
                      <span className="text-[#0d0f14] group-hover/btn:text-white font-black uppercase tracking-widest text-[10px] transition-colors duration-300">Authorize Console</span>
                      <ArrowRight className="w-4 h-4 text-[#0d0f14] group-hover/btn:text-white group-hover/btn:translate-x-1 transition-all duration-300" />
                    </>
                  )}
                </div>
              </button>
            </form>
          </div>
        </motion.div>
        
        <p className="mt-12 text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">
          End-to-end encrypted administrative link
        </p>
      </main>

      <Footer />
    </div>
  );
}
