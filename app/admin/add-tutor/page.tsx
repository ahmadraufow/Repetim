'use client';
import { useState } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { motion } from 'framer-motion';
import { 
  UserPlus, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  LayoutDashboard, 
  BookOpen, 
  DollarSign, 
  Mail,
  Clock,
  ChevronRight
} from 'lucide-react';

export default function AddTutorPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: 'password123',
    city: 'Dushanbe',
    bio: '',
    hourlyPrice: 15,
    specialty: 'Mathematics',
    isOnline: true,
    isOffline: false,
    availability: 'Weekend',
    avatarUrl: '',
    videoUrl: ''
  });
  
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    try {
      const response = await fetch('http://localhost:3001/api/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          password: formData.password,
          specialty: formData.specialty,
          bio: formData.bio,
          hourlyRate: Number(formData.hourlyPrice),
          isOnline: formData.isOnline,
          isOffline: formData.isOffline,
          avatarUrl: formData.avatarUrl,
          videoUrl: formData.videoUrl,
          availability: formData.availability,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create tutor');
      }

      setStatus('success');
      setTimeout(() => setStatus('idle'), 5000);
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <Header />
      <main className="pt-28 pb-20">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-2 text-xs font-bold text-muted uppercase tracking-widest mb-4">
              <LayoutDashboard className="w-3 h-3" />
              <span>Admin</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-primary">Add Tutor</span>
            </div>

            <div className="bg-card rounded-[3rem] border border-border shadow-2xl shadow-primary/5 overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-3">
                <div className="bg-primary p-12 text-white flex flex-col justify-between relative overflow-hidden">
                  <div className="relative z-10">
                    <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8 border border-white/20">
                      <UserPlus className="w-8 h-8" />
                    </div>
                    <h1 className="text-3xl font-bold mb-4 leading-tight">Instructor Panel</h1>
                    <p className="text-white/70 text-sm leading-relaxed mb-8">
                      Register a new instructor. They will be immediately available for students after verification.
                    </p>
                    <ul className="space-y-4">
                      {['Database sync', 'Auto-profile', 'Instant indexing'].map((text, i) => (
                        <li key={i} className="flex items-center gap-3 text-xs font-bold">
                          <CheckCircle className="w-4 h-4 text-secondary" />
                          {text}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-secondary/20 rounded-full blur-3xl" />
                </div>

                <div className="lg:col-span-2 p-12">
                  {status === 'success' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8 p-4 bg-green-500/10 text-green-500 rounded-2xl border border-green-500/20 flex items-center gap-3 text-sm font-bold">
                      <CheckCircle className="w-5 h-5" /> Tutor added successfully!
                    </motion.div>
                  )}
                  {status === 'error' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8 p-4 bg-rose-500/10 text-rose-500 rounded-2xl border border-rose-500/20 flex items-center gap-3 text-sm font-bold">
                      <AlertCircle className="w-5 h-5" /> An error occurred.
                    </motion.div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="space-y-6">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-muted border-b border-border pb-2">Basic Info</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-muted uppercase tracking-wider ml-1">First Name</label>
                          <input required className="w-full px-5 py-4 rounded-2xl bg-surface border border-border outline-none focus:border-primary transition-all text-sm font-medium" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-muted uppercase tracking-wider ml-1">Last Name</label>
                          <input required className="w-full px-5 py-4 rounded-2xl bg-surface border border-border outline-none focus:border-primary transition-all text-sm font-medium" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-muted uppercase tracking-wider ml-1">Email</label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                          <input type="email" required className="w-full pl-12 pr-5 py-4 rounded-2xl bg-surface border border-border outline-none focus:border-primary transition-all text-sm font-medium" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-muted border-b border-border pb-2">Professional Info</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-muted uppercase tracking-wider ml-1">Specialty</label>
                          <select className="w-full px-5 py-4 rounded-2xl bg-surface border border-border outline-none focus:border-primary transition-all text-sm font-medium appearance-none" value={formData.specialty} onChange={e => setFormData({...formData, specialty: e.target.value})}>
                            {['Mathematics', 'Physics', 'Chemistry', 'English', 'Programming', 'Business', 'History', 'Biology', 'Music', 'Sport', 'Russian', 'Spanish', 'Art', 'Geography', 'Economics'].map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-muted uppercase tracking-wider ml-1">Price ($/h)</label>
                          <input type="number" required className="w-full px-5 py-4 rounded-2xl bg-surface border border-border outline-none focus:border-primary transition-all text-sm font-medium" value={formData.hourlyPrice} onChange={e => setFormData({...formData, hourlyPrice: Number(e.target.value)})} />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-muted uppercase tracking-wider ml-1">Bio / About Me</label>
                        <textarea required rows={4} placeholder="Tell students about your expertise..." className="w-full px-5 py-4 rounded-2xl bg-surface border border-border outline-none focus:border-primary transition-all text-sm font-medium" value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-muted uppercase tracking-wider ml-1">Avatar Image URL</label>
                          <input type="url" placeholder="https://..." className="w-full px-5 py-4 rounded-2xl bg-surface border border-border outline-none focus:border-primary transition-all text-sm font-medium" value={formData.avatarUrl} onChange={e => setFormData({...formData, avatarUrl: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-muted uppercase tracking-wider ml-1">Video Introduction URL</label>
                          <input type="url" placeholder="https://youtu.be/..." className="w-full px-5 py-4 rounded-2xl bg-surface border border-border outline-none focus:border-primary transition-all text-sm font-medium" value={formData.videoUrl} onChange={e => setFormData({...formData, videoUrl: e.target.value})} />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-muted uppercase tracking-wider ml-1">Format</label>
                          <div className="flex gap-2 p-1 bg-surface rounded-2xl border border-border">
                            <button type="button" onClick={() => setFormData({...formData, isOnline: !formData.isOnline})} className={`flex-1 py-3 rounded-xl text-[10px] font-bold transition-all ${formData.isOnline ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted'}`}>Online</button>
                            <button type="button" onClick={() => setFormData({...formData, isOffline: !formData.isOffline})} className={`flex-1 py-3 rounded-xl text-[10px] font-bold transition-all ${formData.isOffline ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted'}`}>Offline</button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-muted uppercase tracking-wider ml-1">Availability</label>
                          <select className="w-full px-5 py-4 rounded-2xl bg-surface border border-border outline-none focus:border-primary transition-all text-sm font-medium appearance-none" value={formData.availability} onChange={e => setFormData({...formData, availability: e.target.value})}>
                            {['Morning', 'Afternoon', 'Evening', 'Weekend'].map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>

                    <button type="submit" disabled={status === 'loading'} className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-5 rounded-[1.75rem] transition-all flex items-center justify-center gap-3 shadow-xl shadow-primary/20">
                      {status === 'loading' ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Register & Verify Tutor'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
