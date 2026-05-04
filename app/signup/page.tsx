'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Loader2, AlertCircle, User, Award, CheckCircle2, Mail, Lock, UserCircle, Sparkles, ArrowRight, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

export default function SignupPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'STUDENT' as 'STUDENT' | 'TUTOR',
    avatarUrl: '',
    videoUrl: '',
    specialty: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.98 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');

    try {
      const payload: any = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
        role: formData.role,
      };

      if (formData.role === 'TUTOR') {
        if (formData.avatarUrl.trim()) payload.avatarUrl = formData.avatarUrl.trim();
        if (formData.videoUrl.trim()) payload.videoUrl = formData.videoUrl.trim();
        if (formData.specialty.trim()) payload.specialty = formData.specialty.trim();
      }

      console.log('Registering user:', payload.email);
      const response = await fetch('http://localhost:3001/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log('Registration response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed. Please try again.');
      }

      setStatus('success');
      
      // Auto-login behavior
      if (data.accessToken && data.user) {
        localStorage.setItem('token', data.accessToken);
        localStorage.setItem('userId', data.user.id);
        localStorage.setItem('userRole', data.user.role);
        setTimeout(() => router.push('/dashboard'), 1500);
      } else {
        setTimeout(() => router.push('/login'), 2000);
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      setStatus('error');
      setErrorMsg(err.message || 'An unexpected error occurred. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0f14] text-[#f5f6f8] font-sans antialiased relative overflow-x-hidden selection:bg-[#0ae448]/30">
      {/* Background FX */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-[20%] left-[-10%] w-[50%] h-[50%] bg-[#0ae448]/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[20%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/5 rounded-full blur-[100px]" />
      </div>

      <Header />

      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen pt-32 pb-24 px-6">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className={`w-full transition-all duration-700 ${formData.role === 'TUTOR' ? 'max-w-4xl' : 'max-w-2xl'}`}
        >
          <div className="bg-[#12151c]/40 backdrop-blur-3xl p-8 md:p-14 rounded-[3rem] border border-slate-800/50 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
               <Zap className="w-32 h-32 text-[#0ae448]" />
            </div>

            <div className="relative z-10">
              <div className="text-center mb-12">
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0ae448]/10 border border-[#0ae448]/20 text-[#0ae448] text-[10px] font-black uppercase tracking-widest mb-4"
                >
                  <Sparkles className="w-3 h-3" />
                  Begin your journey
                </motion.div>
                <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-3">Create Account</h1>
                <p className="text-slate-400 font-medium">Join our elite community of learners and mentors</p>
              </div>

              {/* Role Switcher */}
              <div className="flex p-1.5 bg-[#0d0f14]/80 rounded-2xl border border-slate-800 mb-10 max-w-sm mx-auto">
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, role: 'STUDENT'})}
                  className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                    formData.role === 'STUDENT' ? 'bg-[#0ae448] text-[#0d0f14] shadow-lg shadow-[#0ae448]/20' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Student
                </button>
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, role: 'TUTOR'})}
                  className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                    formData.role === 'TUTOR' ? 'bg-[#0ae448] text-[#0d0f14] shadow-lg shadow-[#0ae448]/20' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Tutor
                </button>
              </div>

              <AnimatePresence mode="wait">
                {status === 'error' && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mb-8 p-5 bg-rose-500/10 border border-rose-500/20 rounded-[1.5rem] flex items-start gap-4"
                  >
                    <AlertCircle className="w-6 h-6 text-rose-500 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-black text-rose-400 uppercase tracking-widest mb-1">Registration Issue</p>
                      <p className="text-sm text-rose-200/80 font-medium leading-relaxed">{errorMsg}</p>
                    </div>
                  </motion.div>
                )}

                {status === 'success' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mb-8 p-5 bg-[#0ae448]/10 border border-[#0ae448]/20 rounded-[1.5rem] flex items-center gap-4"
                  >
                    <CheckCircle2 className="w-6 h-6 text-[#0ae448]" />
                    <p className="text-sm font-bold text-[#0ae448]">Account Established. Preparing your workspace...</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSignup} className="space-y-8">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2 group/input">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 group-focus-within/input:text-[#0ae448] transition-colors">First Name</label>
                    <div className="relative">
                      <UserCircle className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within/input:text-[#0ae448] transition-colors" />
                      <input 
                        required
                        value={formData.firstName}
                        onChange={e => setFormData({...formData, firstName: e.target.value})}
                        placeholder="John" 
                        className="w-full pl-14 pr-6 py-4 rounded-2xl bg-[#0d0f14]/50 border border-slate-800 focus:border-[#0ae448]/50 focus:bg-[#0d0f14] outline-none transition-all text-white font-medium text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-2 group/input">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 group-focus-within/input:text-[#0ae448] transition-colors">Last Name</label>
                    <div className="relative">
                      <UserCircle className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within/input:text-[#0ae448] transition-colors" />
                      <input 
                        required
                        value={formData.lastName}
                        onChange={e => setFormData({...formData, lastName: e.target.value})}
                        placeholder="Doe" 
                        className="w-full pl-14 pr-6 py-4 rounded-2xl bg-[#0d0f14]/50 border border-slate-800 focus:border-[#0ae448]/50 focus:bg-[#0d0f14] outline-none transition-all text-white font-medium text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2 group/input">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 group-focus-within/input:text-[#0ae448] transition-colors">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within/input:text-[#0ae448] transition-colors" />
                    <input 
                      type="email" 
                      required
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      placeholder="john@example.com" 
                      className="w-full pl-14 pr-6 py-4 rounded-2xl bg-[#0d0f14]/50 border border-slate-800 focus:border-[#0ae448]/50 focus:bg-[#0d0f14] outline-none transition-all text-white font-medium text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2 group/input">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 group-focus-within/input:text-[#0ae448] transition-colors">Secure Password</label>
                  <div className="relative">
                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within/input:text-[#0ae448] transition-colors" />
                    <input 
                      type="password" 
                      required
                      value={formData.password}
                      onChange={e => setFormData({...formData, password: e.target.value})}
                      placeholder="••••••••" 
                      className="w-full pl-14 pr-6 py-4 rounded-2xl bg-[#0d0f14]/50 border border-slate-800 focus:border-[#0ae448]/50 focus:bg-[#0d0f14] outline-none transition-all text-white font-medium text-sm"
                    />
                  </div>
                </div>

                {formData.role === 'TUTOR' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="pt-6 border-t border-slate-800/50 space-y-6"
                  >
                    <div className="flex items-center gap-2 text-[#0ae448] mb-4">
                      <Award className="w-4 h-4" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Tutor Professional Profile</span>
                    </div>

                    <div className="space-y-2 group/input">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Expertise Specialty</label>
                      <input 
                        value={formData.specialty}
                        onChange={e => setFormData({...formData, specialty: e.target.value})}
                        placeholder="e.g. Full-Stack Web Development" 
                        className="w-full px-6 py-4 rounded-2xl bg-[#0d0f14]/50 border border-slate-800 focus:border-[#0ae448]/50 focus:bg-[#0d0f14] outline-none transition-all text-white font-medium text-sm"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2 group/input">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Avatar Image URL</label>
                        <input 
                          value={formData.avatarUrl}
                          onChange={e => setFormData({...formData, avatarUrl: e.target.value})}
                          placeholder="https://..." 
                          className="w-full px-6 py-4 rounded-2xl bg-[#0d0f14]/50 border border-slate-800 focus:border-[#0ae448]/50 focus:bg-[#0d0f14] outline-none transition-all text-white font-medium text-xs"
                        />
                      </div>
                      <div className="space-y-2 group/input">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Introduction Video URL</label>
                        <input 
                          value={formData.videoUrl}
                          onChange={e => setFormData({...formData, videoUrl: e.target.value})}
                          placeholder="YouTube/Vimeo link" 
                          className="w-full px-6 py-4 rounded-2xl bg-[#0d0f14]/50 border border-slate-800 focus:border-[#0ae448]/50 focus:bg-[#0d0f14] outline-none transition-all text-white font-medium text-xs"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                <button 
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full relative group/btn overflow-hidden rounded-2xl transition-all active:scale-[0.98] disabled:opacity-70 mt-8"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0ae448] to-emerald-400 group-hover/btn:brightness-110 transition-all" />
                  <div className="relative flex items-center justify-center gap-3 py-5 px-6">
                    {status === 'loading' ? (
                      <Loader2 className="w-6 h-6 animate-spin text-[#0d0f14]" />
                    ) : (
                      <>
                        <span className="text-[#0d0f14] font-black uppercase tracking-[0.2em] text-xs">Establish Identity</span>
                        <ArrowRight className="w-5 h-5 text-[#0d0f14] group-hover/btn:translate-x-1 transition-transform" />
                      </>
                    )}
                  </div>
                </button>

                <div className="text-center">
                  <p className="text-xs font-medium text-slate-500">
                    Already part of the community?{' '}
                    <Link href="/login" className="text-[#0ae448] font-black hover:underline underline-offset-4 transition-all">
                      Log In
                    </Link>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
