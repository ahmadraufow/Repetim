'use client';
import { useState, useEffect } from 'react';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageSelector } from '../components/LanguageSelector';
import { 
  LayoutDashboard, 
  Users, 
  Video, 
  BarChart3, 
  Settings, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  TrendingUp, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight, 
  Bell, 
  Mail, 
  Plus, 
  UserPlus, 
  DollarSign, 
  Trash2, 
  Edit3, 
  X, 
  Loader2, 
  Lock,
  Zap,
  Sparkles,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../lib/LanguageContext';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

type AdminTab = 'dashboard' | 'users' | 'moderation' | 'bookings' | 'subjects';

const chartData = [
  { name: 'Jan', lessons: 400 },
  { name: 'Feb', lessons: 600 },
  { name: 'Mar', lessons: 450 },
  { name: 'Apr', lessons: 900 },
  { name: 'May', lessons: 750 },
  { name: 'Jun', lessons: 850 },
  { name: 'Jul', lessons: 600 },
  { name: 'Aug', lessons: 950 },
  { name: 'Sep', lessons: 1000 },
  { name: 'Oct', lessons: 800 },
  { name: 'Nov', lessons: 1100 },
  { name: 'Dec', lessons: 1200 },
];

export default function AdminDashboard() {
  const router = useRouter();
  const [isExiting, setIsExiting] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [usersSubTab, setUsersSubTab] = useState<'users' | 'teachers'>('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();
  
  const handleLogout = () => {
    setIsExiting(true);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      localStorage.removeItem('userRole');
    }
    setTimeout(() => {
      router.push('/admin/login');
    }, 800);
  };

  // Real data state
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [allTeachers, setAllTeachers] = useState<any[]>([]);
  const [allBookings, setAllBookings] = useState<any[]>([]);
  const [allSubjects, setAllSubjects] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>([]);


  // Modal State
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Form State for Add User
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: 'password123',
    role: 'STUDENT',
    avatarUrl: '',
    videoUrl: '',
    specialty: 'Mathematics'
  });

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'English', 'Programming', 
    'Business', 'History', 'Biology', 'Music', 'Sport', 
    'Russian', 'Spanish', 'Art', 'Geography', 'Economics'
  ];

  const getEmbedUrl = (url: string) => {
    if (!url) return null;
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=|shorts\/)([^#\&\?]*).*/;
      const match = url.match(regExp);
      if (match && match[2].length === 11) return `https://www.youtube.com/embed/${match[2]}`;
    }
    if (url.includes('vimeo.com')) {
      const regExp = /vimeo\.com\/(\d+)/;
      const match = url.match(regExp);
      if (match) return `https://player.vimeo.com/video/${match[1]}`;
    }
    return url;
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const [usersRes, teachersRes, bookingsRes, subjectsRes] = await Promise.all([
        fetch('http://localhost:3001/api/users', { headers }),
        fetch('http://localhost:3001/api/teachers', { headers }),
        fetch('http://localhost:3001/api/bookings', { headers }),
        fetch('http://localhost:3001/api/teachers/subjects/all', { headers })
      ]);

      const users = await usersRes.json();
      const teachers = await teachersRes.json();
      const bookings = bookingsRes.ok ? await bookingsRes.json() : [];
      const subjectsList = subjectsRes.ok ? await subjectsRes.json() : [];

      setAllUsers(users);
      setAllTeachers(teachers);
      setAllBookings(bookings);
      setAllSubjects(subjectsList);

      setStats([
        { label: t('totalUsers'), value: users.length.toString(), trend: '+12.5%', isUp: true },
        { label: t('activeTutors'), value: teachers.filter((t: any) => t.status === 'APPROVED').length.toString(), trend: '+5.2%', isUp: true },
        { label: 'Total Bookings', value: bookings.length.toString(), trend: '+24.1%', isUp: true },
        { label: 'Pending Verification', value: teachers.filter((t: any) => t.status === 'PENDING').length.toString(), trend: '-2', isUp: false },
      ]);
    } catch (err) {
      console.error('Failed to fetch admin data:', err);
    } finally {
      setLoading(false);
    }

  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsAddUserModalOpen(false);
        fetchData();
        setFormData({ firstName: '', lastName: '', email: '', password: 'password123', role: 'STUDENT', avatarUrl: '', videoUrl: '', specialty: 'Mathematics' });
      }
    } catch (err) {
      alert('Failed to add user');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await fetch(`http://localhost:3001/api/users/${id}`, { method: 'DELETE' });
      setAllUsers(allUsers.filter(u => u.id !== id));
      fetchData();
    } catch (err) {
      alert('Failed to delete user');
    }
  };

  const handleDeleteTeacher = async (id: string) => {
    if (!confirm('Are you sure you want to delete this teacher?')) return;
    try {
      await fetch(`http://localhost:3001/api/teachers/${id}`, { method: 'DELETE' });
      setAllTeachers(allTeachers.filter(t => t.id !== id));
      fetchData();
    } catch (err) {
      alert('Failed to delete teacher');
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`http://localhost:3001/api/teachers/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setAllTeachers(allTeachers.map(t => t.id === id ? { ...t, status } : t));
        fetchData();
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleSaveEdit = async () => {
    if (!editingItem) return;
    
    const isUser = editingItem.role !== undefined;
    const url = isUser 
      ? `http://localhost:3001/api/users/${editingItem.id}` 
      : `http://localhost:3001/api/teachers/${editingItem.id}`;
    
    try {
      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingItem)
      });
      if (res.ok) {
        fetchData();
        setEditingItem(null);
      } else {
        const error = await res.json();
        alert(`Error: ${error.message || 'Failed to save changes'}`);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to save changes');
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background text-foreground transition-colors duration-800 font-sans antialiased select-none">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  return (
    <AnimatePresence>
      {!isExiting && (
        <motion.div
          initial={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.6, ease: [0.4, 0, 0.2, 1] } }}
          className="min-h-screen bg-background text-foreground transition-colors duration-800 font-sans antialiased relative max-w-[100vw] overflow-x-clip select-none"
        >
          {/* Handcrafted SVG Grain Overlays for Premium Depth */}
          <svg className="fixed inset-0 w-full h-full pointer-events-none opacity-[0.16] mix-blend-soft-light z-50">
            <filter id="noiseFilter">
              <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="4" stitchTiles="stitch" />
            </filter>
            <rect width="100%" height="100%" filter="url(#noiseFilter)" />
          </svg>

          <div className="flex h-screen overflow-hidden relative z-10">
            {/* Sidebar */}
            <aside className="w-72 bg-card/60 border-r border-border flex flex-col p-8 hidden lg:flex select-none">
              <div className="mb-12 flex items-center gap-3">
                 <div className="w-8 h-8 bg-emerald-400 text-background font-serif font-bold text-xl flex items-center justify-center">E</div>
                 <span className="font-serif font-bold text-foreground text-xl tracking-tight select-none">The Ethereal</span>
              </div>
              <div className="mb-10 select-none">
                <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">Navigation Core</span>
              </div>
              <nav className="flex-1 flex flex-col gap-2 select-none">
                {[
                  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard /> },
                  { id: 'users', label: 'Directory Hub', icon: <Users /> },
                  { id: 'moderation', label: 'Moderation', icon: <Video /> },
                  { id: 'bookings', label: 'Global Bookings', icon: <Clock /> },
                  { id: 'subjects', label: 'Subjects Hub', icon: <Sparkles /> },
                ].map((link) => (
                  <button

                    key={link.id}
                    onClick={() => setActiveTab(link.id as AdminTab)}
                    className={`w-full flex items-center gap-4 px-5 py-4 rounded-none font-mono text-[10px] font-bold uppercase tracking-wider transition-all ${
                      activeTab === link.id 
                        ? 'bg-emerald-500/10 border-l-2 border-emerald-400 text-emerald-300' 
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="w-4 h-4 flex-shrink-0">{link.icon}</div>
                    <span>{link.label}</span>
                  </button>
                ))}
              </nav>
              <div className="border-t border-slate-900/40 pt-6 mt-6 select-none">
                 <Link href="/admin/add-tutor" className="w-full flex items-center gap-3 px-4 py-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-emerald-500 hover:text-[#0d0f14] transition-all">
                  <Plus className="w-4 h-4" />
                  <span>Quick Add Tutor</span>
                </Link>
              </div>

              {/* Utility Dock with Theme Switch and Logout */}
              <div className="border-t border-slate-900/40 pt-6 mt-6 flex items-center justify-between gap-3 select-none">
                 <ThemeToggle />
                 <button
                   onClick={handleLogout}
                   className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 hover:border-rose-500/30 text-rose-400 font-mono text-[10px] font-bold uppercase tracking-wider transition-all select-none cursor-pointer"
                 >
                   <LogOut className="w-3.5 h-3.5" />
                   <span>Sign Out</span>
                 </button>
              </div>
            </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-10 lg:p-14 select-none">
          <div className="max-w-7xl mx-auto space-y-12">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 select-none pb-8 border-b border-slate-900/40">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
                  <span className="font-mono text-[10px] font-bold text-emerald-400 uppercase tracking-widest leading-none">Administrative Panel</span>
                </div>
                <h1 className="font-serif text-3xl md:text-5xl font-bold tracking-tight text-[#fbfbfc] mb-2 select-none leading-none">
                  {activeTab === 'dashboard' && 'Marketplace Analytics'}
                  {activeTab === 'users' && 'Account Management'}
                  {activeTab === 'moderation' && 'Moderation Submissions'}
                </h1>
                <p className="font-sans text-slate-400 font-medium select-none text-sm">Control site engine profiles and perform moderation operations.</p>
              </div>
              <div className="flex items-center gap-4 select-none">
                <div className="flex items-center bg-[#12151c]/60 rounded-none px-4 py-3 border border-slate-800/40">
                  <Search className="w-4 h-4 text-slate-600 mr-2 select-none" />
                  <input 
                    type="text" 
                    placeholder="Search entry..." 
                    className="bg-transparent border-none outline-none text-xs w-44 text-slate-300 placeholder:text-slate-600 font-sans font-medium select-none tracking-tight"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button 
                    onClick={() => setIsAddUserModalOpen(true)}
                    className="flex items-center gap-2 ml-4 pl-4 border-l border-slate-800/40 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300 transition-all select-none cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Add User</span>
                  </button>
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 'dashboard' && (
                <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-12 select-none">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 select-none">
                    {stats.map((stat, i) => (
                      <div key={i} className="bg-[#12151c]/40 border-l border-slate-800/30 p-8 flex flex-col justify-between hover:border-l-emerald-500/50 transition-all">
                        <p className="font-mono text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-4 select-none">{stat.label}</p>
                        <div className="flex items-baseline gap-3">
                          <h4 className="font-serif text-4xl font-bold text-[#fbfbfc]">{stat.value}</h4>
                          <div className={`flex items-center font-mono text-[10px] font-bold ${stat.isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {stat.isUp ? <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-1" />}
                            {stat.trend}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-[#12151c]/60 border-l border-slate-800/40 p-12 select-none">
                    <h3 className="font-serif text-2xl font-bold text-[#fbfbfc] mb-8 select-none">Platform Usage Dynamics</h3>
                    <div className="h-80 w-full select-none">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id="colorLessons" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                              <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                          <XAxis dataKey="name" stroke="#475569" style={{ fontSize: '10px', fontFamily: 'monospace' }} />
                          <YAxis stroke="#475569" style={{ fontSize: '10px', fontFamily: 'monospace' }} />
                          <Tooltip contentStyle={{ backgroundColor: '#12151c', borderColor: '#334155', fontSize: '11px', fontFamily: 'sans-serif' }} />
                          <Area type="monotone" dataKey="lessons" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorLessons)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'users' && (
                <motion.div key="users" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8 select-none">
                  {/* Sub-tabs for users & teachers */}
                  <div className="flex gap-2 bg-[#12151c]/40 border border-slate-800/30 w-fit p-1 select-none">
                    <button onClick={() => setUsersSubTab('users')} className={`px-6 py-2.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all select-none ${usersSubTab === 'users' ? 'bg-[#fbfbfc] text-[#0d0f14]' : 'text-slate-400 hover:text-slate-200'}`}>Users</button>
                    <button onClick={() => setUsersSubTab('teachers')} className={`px-6 py-2.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all select-none ${usersSubTab === 'teachers' ? 'bg-[#fbfbfc] text-[#0d0f14]' : 'text-slate-400 hover:text-slate-200'}`}>Tutors</button>
                  </div>

                  <div className="bg-[#12151c]/60 border border-slate-800/40 overflow-hidden select-none">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse select-none">
                        <thead>
                          <tr className="bg-[#0d0f14] text-slate-500 border-b border-slate-900/40">
                            <th className="p-6 font-mono text-[10px] font-bold uppercase tracking-widest">Name & Ident</th>
                            <th className="p-6 font-mono text-[10px] font-bold uppercase tracking-widest">Role</th>
                            <th className="p-6 font-mono text-[10px] font-bold uppercase tracking-widest">Contact Point</th>
                            <th className="p-6 font-mono text-[10px] font-bold uppercase tracking-widest text-right">Settings</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900/40 text-slate-300 font-medium font-sans">
                          {usersSubTab === 'users' ? (
                            allUsers.filter(u => `${u.firstName} ${u.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase())).map((u) => (
                              <tr key={u.id} className="hover:bg-[#12151c]/30 transition-colors select-none">
                                <td className="p-6">
                                   <div className="flex items-center gap-4 select-none">
                                      <img src={u.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50&h=50&fit=crop'} className="w-10 h-10 object-cover" alt="" />
                                      <div>
                                         <p className="font-serif text-base font-bold text-[#fbfbfc] leading-none mb-1">{u.firstName} {u.lastName}</p>
                                         <p className="font-mono text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none">ID: {u.id.slice(0, 8)}</p>
                                      </div>
                                   </div>
                                </td>
                                <td className="p-6">
                                  <span className={`px-3 py-1 text-[9px] font-mono font-bold tracking-wider uppercase border select-none ${u.role === 'ADMIN' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : u.role === 'TUTOR' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
                                    {u.role}
                                  </span>
                                </td>
                                <td className="p-6 text-sm">{u.email}</td>
                                <td className="p-6 text-right">
                                   <div className="flex items-center justify-end gap-3">
                                      <button onClick={() => setEditingItem(u)} className="p-2 text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                                      <button onClick={() => handleDeleteUser(u.id)} className="p-2 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                                   </div>
                                </td>
                              </tr>
                            ))
                          ) : (
                            allTeachers.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.specialty.toLowerCase().includes(searchQuery.toLowerCase())).map((t) => (
                              <tr key={t.id} className="hover:bg-[#12151c]/30 transition-colors select-none">
                                <td className="p-6">
                                   <div className="flex items-center gap-4 select-none">
                                      <img src={t.avatarUrl || 'https://images.unsplash.com/photo-1544717297-fa154daaf762?w=50&h=50&fit=crop'} className="w-10 h-10 object-cover" alt="" />
                                      <div>
                                         <p className="font-serif text-base font-bold text-[#fbfbfc] leading-none mb-1">{t.name}</p>
                                         <p className="font-mono text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none">{t.specialty}</p>
                                      </div>
                                   </div>
                                </td>
                                <td className="p-6">
                                   <span className={`px-3 py-1 text-[9px] font-mono font-bold tracking-wider uppercase border ${t.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : t.status === 'PENDING' ? 'bg-amber-500/10 text-amber-300 border-amber-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                                      {t.status}
                                   </span>
                                </td>
                                <td className="p-6 font-mono text-sm">${t.hourlyRate || 45}/hr</td>
                                <td className="p-6 text-right">
                                   <div className="flex items-center justify-end gap-3">
                                      <button onClick={() => setEditingItem(t)} className="p-2 text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                                      <button onClick={() => handleDeleteTeacher(t.id)} className="p-2 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                                   </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'moderation' && (
                <motion.div key="moderation" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8 select-none">
                   <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 select-none">
                     {allTeachers.filter(t => t.status === 'PENDING').map((v) => (
                       <div key={v.id} className="bg-[#12151c]/60 border border-slate-800/40 overflow-hidden flex flex-col h-full hover:border-emerald-500/40 transition-all">
                         <div className="w-full h-52 bg-black relative select-none">
                            {v.videoUrl && getEmbedUrl(v.videoUrl) ? (
                              <iframe 
                                src={getEmbedUrl(v.videoUrl) || ''}
                                className="w-full h-full"
                                allowFullScreen
                              ></iframe>
                            ) : (
                              <img src={v.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=250&fit=crop'} className="w-full h-full object-cover" alt="" />
                            )}
                         </div>
                         <div className="p-8 flex flex-col flex-1 select-none">
                            <p className="font-serif text-lg font-bold text-[#fbfbfc] mb-1 select-none">{v.name}</p>
                            <p className="font-mono text-[10px] font-bold text-emerald-400 mb-3 uppercase tracking-wider select-none">{v.specialty}</p>
                            <p className="font-sans text-xs font-normal text-slate-400 line-clamp-2 leading-relaxed mb-6 select-none">{v.bio || 'New registration pending review'}</p>
                            <div className="flex items-center gap-3 mt-auto pt-4 border-t border-slate-800/40 select-none">
                               <button onClick={() => handleUpdateStatus(v.id, 'APPROVED')} className="flex-1 bg-[#fbfbfc] hover:bg-emerald-400 text-[#0d0f14] py-3.5 rounded-none font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer">Approve</button>
                               <button onClick={() => handleUpdateStatus(v.id, 'REJECTED')} className="flex-1 bg-[#0d0f14] hover:bg-rose-600 border border-slate-800 hover:border-rose-600 text-slate-400 hover:text-[#fbfbfc] py-3.5 rounded-none font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer">Decline</button>
                            </div>
                         </div>
                       </div>
                     ))}
                     {allTeachers.filter(t => t.status === 'PENDING').length === 0 && (
                        <div className="col-span-full py-20 bg-[#12151c]/40 border border-dashed border-slate-800/40 rounded-none text-center select-none">
                           <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-4" />
                           <p className="font-serif text-2xl font-bold text-[#fbfbfc] mb-1 select-none">All completed</p>
                           <p className="font-mono text-[9px] font-bold text-slate-500 uppercase tracking-widest">No pending review profiles currently found.</p>
                        </div>
                     )}
                   </div>
                </motion.div>
              )}

              {activeTab === 'bookings' && (
                <motion.div key="bookings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8 select-none">
                  <div className="bg-[#12151c]/60 border border-slate-800/40 overflow-hidden select-none">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse select-none">
                        <thead>
                          <tr className="bg-[#0d0f14] text-slate-500 border-b border-slate-900/40">
                            <th className="p-6 font-mono text-[10px] font-bold uppercase tracking-widest">Student</th>
                            <th className="p-6 font-mono text-[10px] font-bold uppercase tracking-widest">Tutor</th>
                            <th className="p-6 font-mono text-[10px] font-bold uppercase tracking-widest">Subject & Format</th>
                            <th className="p-6 font-mono text-[10px] font-bold uppercase tracking-widest">Date & Time</th>
                            <th className="p-6 font-mono text-[10px] font-bold uppercase tracking-widest">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900/40 text-slate-300 font-medium font-sans">
                          {allBookings.filter(b => b.student?.email.toLowerCase().includes(searchQuery.toLowerCase()) || b.tutor?.email.toLowerCase().includes(searchQuery.toLowerCase())).map((b) => {
                            const bDate = new Date(b.date);
                            return (
                              <tr key={b.id} className="hover:bg-[#12151c]/30 transition-colors select-none">
                                <td className="p-6">
                                  <p className="font-serif text-base font-bold text-[#fbfbfc] leading-none mb-1">
                                    {b.student ? `${b.student.firstName || ''} ${b.student.lastName || ''}`.trim() : 'Deleted User'}
                                  </p>
                                  <p className="font-mono text-[9px] font-bold text-slate-500 tracking-widest leading-none">{b.student?.email || 'N/A'}</p>
                                </td>
                                <td className="p-6">
                                  <p className="font-serif text-base font-bold text-[#fbfbfc] leading-none mb-1">
                                    {b.tutor ? `${b.tutor.firstName || ''} ${b.tutor.lastName || ''}`.trim() : 'Deleted User'}
                                  </p>
                                  <p className="font-mono text-[9px] font-bold text-slate-500 tracking-widest leading-none">{b.tutor?.email || 'N/A'}</p>
                                </td>
                                <td className="p-6">
                                  <p className="font-serif text-base font-bold text-[#fbfbfc] leading-none mb-1">
                                    {b.subject?.name || 'Subject Trial'}
                                  </p>
                                  <p className="font-mono text-[9px] font-bold text-slate-500 tracking-widest uppercase">{b.format || 'ONLINE'}</p>
                                </td>
                                <td className="p-6 text-sm font-sans">
                                  {bDate.toLocaleDateString()} {bDate.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                                </td>
                                <td className="p-6">
                                  <span className={`px-3 py-1 text-[9px] font-mono font-bold tracking-wider uppercase border select-none ${b.status === 'ACCEPTED' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : b.status === 'PENDING' ? 'bg-amber-500/10 text-amber-300 border-amber-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                                    {b.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                          {allBookings.length === 0 && (
                            <tr>
                              <td colSpan={5} className="p-12 text-center text-slate-500 font-mono text-xs uppercase tracking-wider">No Bookings Found</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'subjects' && (
                <motion.div key="subjects" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8 select-none">
                  {/* Create Subject Quick Form */}
                  <div className="bg-[#12151c]/60 border border-slate-800/40 p-8 flex flex-col sm:flex-row items-center gap-4">
                    <input
                      type="text"
                      id="new-subject-input"
                      placeholder="Enter Subject Name (e.g., Biology)"
                      className="flex-1 bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-3 text-sm font-medium text-slate-200 transition-all"
                    />
                    <button
                      onClick={async () => {
                        const input = document.getElementById('new-subject-input') as HTMLInputElement;
                        if (!input || !input.value.trim()) return;
                        try {
                          const res = await fetch('http://localhost:3001/api/teachers/subjects/add', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ name: input.value.trim() }),
                          });
                          if (res.ok) {
                            input.value = '';
                            fetchData();
                          }
                        } catch (err) {
                          alert('Failed to create subject');
                        }
                      }}
                      className="px-6 py-3.5 bg-[#fbfbfc] hover:bg-emerald-400 text-[#0d0f14] font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap"
                    >
                      Add Subject
                    </button>
                  </div>

                  {/* List of Subjects */}
                  <div className="bg-[#12151c]/60 border border-slate-800/40 overflow-hidden select-none">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse select-none">
                        <thead>
                          <tr className="bg-[#0d0f14] text-slate-500 border-b border-slate-900/40">
                            <th className="p-6 font-mono text-[10px] font-bold uppercase tracking-widest">Subject Ident</th>
                            <th className="p-6 font-mono text-[10px] font-bold uppercase tracking-widest">Name</th>
                            <th className="p-6 font-mono text-[10px] font-bold uppercase tracking-widest text-right">Delete</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900/40 text-slate-300 font-medium font-sans">
                          {allSubjects.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase())).map((s) => (
                            <tr key={s.id} className="hover:bg-[#12151c]/30 transition-colors select-none">
                              <td className="p-6 font-mono text-xs text-slate-500">{s.id.slice(0, 8)}</td>
                              <td className="p-6 text-base font-serif font-bold text-[#fbfbfc]">{s.name}</td>
                              <td className="p-6 text-right">
                                <button
                                  onClick={async () => {
                                    if (!confirm('Are you sure you want to delete this subject?')) return;
                                    try {
                                      const res = await fetch(`http://localhost:3001/api/teachers/subjects/${s.id}`, {
                                        method: 'DELETE',
                                      });
                                      if (res.ok) fetchData();
                                    } catch (err) {
                                      alert('Failed to delete subject');
                                    }
                                  }}
                                  className="p-2 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                          {allSubjects.length === 0 && (
                            <tr>
                              <td colSpan={3} className="p-12 text-center text-slate-500 font-mono text-xs uppercase tracking-wider">No Subjects Found</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>


          </div>
        </main>
      </div>

      {/* Add User Modal */}
      <AnimatePresence>
         {isAddUserModalOpen && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 select-none">
               <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#12151c]/95 border-l border-slate-800/40 max-w-xl w-full p-12 max-h-[90vh] overflow-y-auto select-none">
                  <div className="flex justify-between items-center mb-8">
                     <h3 className="font-serif text-2xl font-bold text-[#fbfbfc] select-none">New Entry Creation</h3>
                     <button onClick={() => setIsAddUserModalOpen(false)} className="p-2 text-slate-400 hover:text-white"><X /></button>
                  </div>
                  <form onSubmit={handleAddUser} className="space-y-6">
                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                           <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">First Name</label>
                           <input required className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-medium text-slate-200 transition-all" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} />
                        </div>
                        <div className="space-y-1">
                           <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">Last Name</label>
                           <input required className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-medium text-slate-200 transition-all" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} />
                        </div>
                     </div>
                     <div className="space-y-1">
                        <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">Email</label>
                        <input required type="email" className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-medium text-slate-200 transition-all" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                           <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">Role</label>
                           <select className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-bold text-slate-300 transition-all" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                              <option value="STUDENT">STUDENT</option>
                              <option value="TUTOR">TUTOR</option>
                              <option value="ADMIN">ADMIN</option>
                           </select>
                        </div>
                        <div className="space-y-1">
                           <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">Password</label>
                           <input required className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-medium text-slate-200 transition-all" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                        </div>
                     </div>
                     {formData.role === 'TUTOR' && (
                        <div className="border-t border-dashed border-slate-800/40 pt-4 mt-4 space-y-4 select-none">
                           <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-400">Additional Tutor Configuration</p>
                           <div className="space-y-1">
                              <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">Specialty</label>
                              <select className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-bold text-slate-300 transition-all" value={formData.specialty} onChange={e => setFormData({...formData, specialty: e.target.value})}>
                                 {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                           </div>
                           <div className="space-y-1">
                              <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">Introduction Video URL</label>
                              <input className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-medium text-slate-200 transition-all" value={formData.videoUrl} onChange={e => setFormData({...formData, videoUrl: e.target.value})} />
                           </div>
                        </div>
                     )}
                     <button type="submit" className="w-full bg-[#fbfbfc] hover:bg-emerald-400 text-[#0d0f14] font-mono font-bold py-4.5 rounded-none shadow-lg transition-all select-none uppercase tracking-wider text-[11px] cursor-pointer">Register & Setup Profile</button>
                  </form>
               </motion.div>
            </div>
         )}
      </AnimatePresence>

      {/* Inline Edit Modal */}
      <AnimatePresence>
         {editingItem && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 select-none">
               <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#12151c]/95 border-l border-slate-800/40 max-w-xl w-full p-12 max-h-[90vh] overflow-y-auto select-none">
                  <div className="flex justify-between items-center mb-8">
                     <h3 className="font-serif text-2xl font-bold text-[#fbfbfc] select-none">Update Entry Engine</h3>
                     <button onClick={() => setEditingItem(null)} className="p-2 text-slate-400 hover:text-white"><X /></button>
                  </div>
                  <div className="space-y-6">
                     {editingItem.role !== undefined ? (
                        <>
                           <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                 <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">First Name</label>
                                 <input required className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-medium text-slate-200 transition-all" value={editingItem.firstName || ''} onChange={e => setEditingItem({...editingItem, firstName: e.target.value})} />
                              </div>
                              <div className="space-y-1">
                                 <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">Last Name</label>
                                 <input required className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-medium text-slate-200 transition-all" value={editingItem.lastName || ''} onChange={e => setEditingItem({...editingItem, lastName: e.target.value})} />
                              </div>
                           </div>
                           <div className="space-y-1">
                              <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">Email Address</label>
                              <input required type="email" className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-medium text-slate-200 transition-all" value={editingItem.email || ''} onChange={e => setEditingItem({...editingItem, email: e.target.value})} />
                           </div>
                        </>
                     ) : (
                        <>
                           <div className="space-y-1">
                              <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">Full Name</label>
                              <input required className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-medium text-slate-200 transition-all" value={editingItem.name || ''} onChange={e => setEditingItem({...editingItem, name: e.target.value})} />
                           </div>
                           <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                 <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">Specialty</label>
                                 <select className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-bold text-slate-300 transition-all" value={editingItem.specialty || ''} onChange={e => setEditingItem({...editingItem, specialty: e.target.value})}>
                                    {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                                 </select>
                              </div>
                              <div className="space-y-1">
                                 <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">Rate ($/hr)</label>
                                 <input type="number" className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-medium text-slate-200 transition-all" value={editingItem.hourlyRate || 0} onChange={e => setEditingItem({...editingItem, hourlyRate: Number(e.target.value)})} />
                              </div>
                           </div>
                           <div className="space-y-1">
                              <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">Video Introduction URL</label>
                              <input className="w-full bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 rounded-none outline-none px-5 py-4 text-sm font-medium text-slate-200 transition-all" value={editingItem.videoUrl || ''} onChange={e => setEditingItem({...editingItem, videoUrl: e.target.value})} />
                           </div>
                        </>
                     )}
                     <button onClick={handleSaveEdit} className="w-full bg-[#fbfbfc] hover:bg-emerald-400 text-[#0d0f14] font-mono font-bold py-4.5 rounded-none shadow-lg transition-all select-none uppercase tracking-wider text-[11px] cursor-pointer">Save Changes</button>
                  </div>
               </motion.div>
            </div>
         )}
      </AnimatePresence>

        </motion.div>
      )}
    </AnimatePresence>
  );
}
