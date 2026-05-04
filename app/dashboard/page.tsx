'use client';
import { useState, useEffect, useRef } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { 
  LayoutDashboard, 
  BookOpen, 
  MessageCircle, 
  Calendar, 
  Settings as SettingsIcon, 
  TrendingUp, 
  Clock, 
  Star,
  ChevronRight,
  ShieldAlert,
  User,
  Mail,
  Briefcase,
  FileText,
  DollarSign,
  Save,
  CheckCircle2,
  Loader2,
  Camera,
  Link as LinkIcon,
  Upload,
  Video,
  PlayCircle,
  Send,
  Search,
  Zap,
  Sparkles,
  Mic
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useLanguage } from '../lib/LanguageContext';
import { TranslationKey } from '../lib/translations';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

export default function DashboardPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [acceptedBookings, setAcceptedBookings] = useState<any[]>([]);
  const [acceptedCount, setAcceptedCount] = useState(0);
  const [showAcceptedBanner, setShowAcceptedBanner] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<any>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);

  const [profile, setProfile] = useState({
    name: '',
    email: '',
    specialty: '',
    bio: '',
    hourlyRate: 0,
    avatarUrl: '',
    videoUrl: ''
  });

  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');

  // Use TanStack Query for Conversations
  const { data: conversationsData } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3001/api/messages/conversations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch conversations');
      return res.json();
    },
    enabled: activeTab === 'messages'
  });

  // Student accepted booking notifications
  const { data: myBookingsData } = useQuery({
    queryKey: ['myBookings', userId],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3001/api/bookings/my', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to fetch bookings');
      return res.json();
    },
    enabled: !!userId && userRole === 'STUDENT',
    refetchInterval: 15000,
  });

  useEffect(() => {
    if (!myBookingsData || !Array.isArray(myBookingsData.data)) return;
    const accepted = myBookingsData.data.filter((booking: any) => booking.status === 'ACCEPTED');
    const seen: string[] = JSON.parse(localStorage.getItem('seenAcceptedBookingIds') || '[]');
    const newAccepted = accepted.filter((booking: any) => !seen.includes(booking.id));

    setAcceptedBookings(newAccepted);
    setAcceptedCount(newAccepted.length);
    setShowAcceptedBanner(newAccepted.length > 0);
  }, [myBookingsData]);

  const dismissAcceptedNotifications = () => {
    if (!myBookingsData || !Array.isArray(myBookingsData.data)) {
      setShowAcceptedBanner(false);
      return;
    }
    const accepted = myBookingsData.data.filter((booking: any) => booking.status === 'ACCEPTED');
    localStorage.setItem('seenAcceptedBookingIds', JSON.stringify(accepted.map((booking: any) => booking.id)));
    setShowAcceptedBanner(false);
  };

  // Flatten conversations into a unified list
  const conversations = (() => {
    if (!conversationsData) return [];
    const list: any[] = [];
    if (conversationsData.sent) {
      conversationsData.sent.forEach((c: any) => {
        list.push({
          id: c.teacherId,
          name: c.teacher?.name || 'Unknown',
          avatarUrl: c.teacher?.avatarUrl,
          type: 'sent',
          lastMessage: c.content,
          createdAt: c.createdAt,
        });
      });
    }
    if (conversationsData.received) {
      conversationsData.received.forEach((c: any) => {
        list.push({
          id: c.senderId,
          name: `${c.sender?.firstName || ''} ${c.sender?.lastName || ''}`.trim() || 'Unknown',
          avatarUrl: c.sender?.avatarUrl,
          type: 'received',
          lastMessage: c.content,
          createdAt: c.createdAt,
        });
      });
    }
    return list;
  })();

  // Use TanStack Query for Messages
  const { data: chatMessages = [], isLoading: isChatLoading } = useQuery({
    queryKey: ['messages', selectedConversation],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/api/messages/with/${selectedConversation}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch messages');
      return res.json();
    },
    enabled: !!selectedConversation
  });

  // Mutation for sending messages
  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3001/api/messages', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          teacherId: selectedConversation,
          content
        })
      });
      if (!res.ok) throw new Error('Failed to send message');
      return res.json();
    },
    onSuccess: () => {
      setNewMessage('');
      queryClient.invalidateQueries({ queryKey: ['messages', selectedConversation] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    }
  });

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;
    sendMutation.mutate(newMessage);
  };

  const tabParam = searchParams.get('tab');
  const tutorIdParam = searchParams.get('tutorId');

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    const id = localStorage.getItem('userId');
    const token = localStorage.getItem('token');

    if (!token || !id) {
       router.push('/login');
       return;
    }

    setUserRole(role);
    setUserId(id);

    if (tabParam) {
      setActiveTab(tabParam);
      if (tutorIdParam && tutorIdParam !== 'null' && tutorIdParam !== 'undefined') {
        setSelectedConversation(tutorIdParam);
      }
    } else {
      const jumpTo = localStorage.getItem('activeDashboardTab');
      if (jumpTo) {
        setActiveTab(jumpTo);
        localStorage.removeItem('activeDashboardTab');
        const selectConv = localStorage.getItem('selectedConversation');
        if (selectConv) {
          setSelectedConversation(selectConv);
          localStorage.removeItem('selectedConversation');
        }
      }
    }

    fetchProfile(id, role);
  }, [tabParam, tutorIdParam]);

  const fetchProfile = async (id: string, role: string | null) => {
    setIsLoading(true);
    try {
      const isTeacher = role?.toUpperCase() === 'TEACHER' || role?.toUpperCase() === 'TUTOR' || userRole?.toUpperCase() === 'TEACHER' || userRole?.toUpperCase() === 'TUTOR';
      const endpoint = isTeacher ? `teachers/${id}` : `users/${id}`;
      let res = await fetch(`http://localhost:3001/api/${endpoint}`);
      if (!res.ok) {
        const altEndpoint = isTeacher ? `users/${id}` : `teachers/${id}`;
        res = await fetch(`http://localhost:3001/api/${altEndpoint}`);
      }
      if (res.ok) {
        const data = await res.json();
        setProfile({
          name: data.name || `${data.firstName || ''} ${data.lastName || ''}`.trim(),
          email: data.email,
          specialty: data.specialty || '',
          bio: data.bio || '',
          hourlyRate: Number(data.hourlyRate) || 0,
          avatarUrl: data.avatarUrl || '',
          videoUrl: data.videoUrl || ''
        });
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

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
    return null;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile({ ...profile, avatarUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    
    setIsSaving(true);
    const token = localStorage.getItem('token');
    try {
      const isTeacher = userRole?.toUpperCase() === 'TEACHER' || userRole?.toUpperCase() === 'TUTOR';
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      if (isTeacher) {
        let tId = userId;
        try {
          const tRes = await fetch('http://localhost:3001/api/teachers');
          if (tRes.ok) {
            const teachers = await tRes.json();
            const me = teachers.find((t: any) => t.userId === userId || t.email === profile.email || t.id === userId);
            if (me) tId = me.id;
          }
        } catch (_) {}

        await fetch(`http://localhost:3001/api/teachers/${tId}`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ 
            name: profile.name, 
            specialty: profile.specialty, 
            bio: profile.bio, 
            hourlyRate: Number(profile.hourlyRate) || 0, 
            avatarUrl: profile.avatarUrl,
            videoUrl: profile.videoUrl
          })
        });

        await fetch(`http://localhost:3001/api/users/${userId}`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ 
            firstName: (profile.name || '').split(' ')[0] || '', 
            lastName: (profile.name || '').split(' ').slice(1).join(' ') || '', 
            avatarUrl: profile.avatarUrl
          })
        });
      } else {
        await fetch(`http://localhost:3001/api/users/${userId}`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ 
            firstName: (profile.name || '').split(' ')[0] || '', 
            lastName: (profile.name || '').split(' ').slice(1).join(' ') || '', 
            avatarUrl: profile.avatarUrl,
            videoUrl: profile.videoUrl
          })
        });
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err: any) {
      alert(`Network Error: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const isTeacher = userRole?.toUpperCase() === 'TEACHER' || userRole?.toUpperCase() === 'TUTOR';
  const embedUrl = getEmbedUrl(profile.videoUrl);

  if (isLoading) {
     return (
        <div className="min-h-screen bg-[#0d0f14] flex flex-col items-center justify-center select-none font-sans antialiased text-[#f5f6f8]">
           <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
           <p className="font-mono text-[10px] font-bold tracking-wider text-slate-500 uppercase mt-4 animate-pulse">Synchronizing Engine...</p>
        </div>
     );
  }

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
          {showAcceptedBanner && acceptedBookings.length > 0 && (
            <div className="mb-8 rounded-[2rem] border border-emerald-500/20 bg-emerald-500/10 p-6 text-emerald-100">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-200">Новая бронь принята</p>
                  <p className="mt-2 text-sm text-slate-100">
                    Преподаватель подтвердил {acceptedBookings.length} запрос{acceptedBookings.length === 1 ? '' : 'а'} на урок. Проверьте детали в своём профиле.
                  </p>
                  {acceptedBookings[0] && (
                    <p className="mt-2 text-xs text-slate-200">
                      {acceptedBookings[0].tutor?.firstName || 'Преподаватель'} {acceptedBookings[0].tutor?.lastName || ''} принял урок по {acceptedBookings[0].subject?.name || 'предмету'} на {new Date(acceptedBookings[0].date).toLocaleString()}.
                    </p>
                  )}
                </div>
                <button
                  onClick={dismissAcceptedNotifications}
                  className="self-start rounded-full bg-emerald-400 px-4 py-2 text-xs font-bold uppercase tracking-wider text-black transition hover:bg-emerald-300"
                >
                  Скрыть
                </button>
              </div>
            </div>
          )}
          <div className="flex flex-col lg:flex-row gap-16 mt-8">
            
            {/* Sidebar */}
            <aside className="w-full lg:w-72 flex-shrink-0 select-none">
              <div className="bg-[#12151c]/60 border-l border-slate-800/40 p-8 sticky top-32">
                <div className="flex flex-col items-center text-center mb-8 pb-8 border-b border-slate-900/40 select-none">
                   <div className="relative group mb-6">
                      <div className="w-24 h-24 rounded-none overflow-hidden border border-slate-800 bg-[#0d0f14] transition-all duration-300">
                         {profile.avatarUrl ? (
                            <img src={profile.avatarUrl} alt={profile.name} className="w-full h-full object-cover select-none" />
                         ) : (
                            <div className="w-full h-full bg-[#0d0f14] flex items-center justify-center text-emerald-400">
                               <User className="w-8 h-8" />
                            </div>
                         )}
                      </div>
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute -bottom-2 -right-2 w-7 h-7 bg-emerald-400 text-[#0d0f14] rounded-none flex items-center justify-center shadow-lg hover:scale-105 transition-all select-none border border-emerald-500/20"
                      >
                         <Camera className="w-3.5 h-3.5" />
                      </button>
                   </div>
                   <h3 className="font-serif text-2xl font-bold text-[#fbfbfc] truncate w-full select-none leading-tight">{profile.name}</h3>
                   <p className="font-mono text-[9px] font-bold text-emerald-400 uppercase tracking-widest mt-2 select-none">
                      {isTeacher ? t('teacherDashboard' as TranslationKey) : t('studentDashboard' as TranslationKey)}
                   </p>
                </div>

                <nav className="space-y-2 select-none">
                  {[
                    { id: 'overview', label: t('overview' as TranslationKey), icon: <LayoutDashboard className="w-4.5 h-4.5" /> },
                    ...(isTeacher ? [{ id: 'analytics', label: 'Analytics & Earnings', icon: <TrendingUp className="w-4.5 h-4.5" /> }] : []),
                    { id: 'messages', label: t('messages' as TranslationKey), icon: <MessageCircle className="w-4.5 h-4.5" /> },
                    { id: 'settings', label: t('editProfile' as TranslationKey), icon: <SettingsIcon className="w-4.5 h-4.5" /> },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-4 px-5 py-4 rounded-none font-mono text-[10px] font-bold uppercase tracking-wider transition-all ${
                        activeTab === item.id 
                        ? 'bg-emerald-500/10 border-l-2 border-emerald-400 text-emerald-300' 
                        : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  ))}
                </nav>
              </div>

            </aside>

            {/* Content Area */}
            <div className="flex-1 min-w-0 select-none">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden select-none" 
              />
              
              <AnimatePresence mode="wait">
                {activeTab === 'overview' && (
                  <motion.div 
                    key="overview"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="space-y-12 select-none"
                  >
                    <div className="bg-[#12151c]/60 border-l border-slate-800/40 p-12 relative overflow-hidden select-none">
                      <div className="relative z-10 select-none">
                        <div className="flex items-center gap-2 mb-4">
                          <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
                          <span className="font-mono text-[10px] font-bold text-emerald-400 uppercase tracking-widest leading-none">Management Center</span>
                        </div>
                        <h1 className="font-serif text-4xl md:text-5xl font-bold tracking-tight mb-3 text-[#fbfbfc]">
                           {isTeacher ? t('teacherDashboard' as TranslationKey) : t('studentDashboard' as TranslationKey)}
                        </h1>
                        <p className="font-sans text-slate-400 font-medium select-none">{t('welcomeBack' as TranslationKey)}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 select-none">
                       {[
                         { label: t('lessonsCompleted' as TranslationKey), value: '12', icon: <BookOpen className="w-5 h-5" />, color: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' },
                         { label: t('totalHours' as TranslationKey), value: '24h', icon: <Clock className="w-5 h-5" />, color: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' },
                         { label: 'Rating', value: '4.9', icon: <Star className="w-5 h-5" />, color: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' },
                       ].map((stat, i) => (
                         <div key={i} className="bg-[#12151c]/40 border-l border-slate-800/30 p-8 flex flex-col items-start select-none">
                           <div className={`w-12 h-12 ${stat.color} rounded-none flex items-center justify-center mb-8`}>
                              {stat.icon}
                           </div>
                           <p className="font-serif text-4xl font-bold mb-2 text-[#fbfbfc]">{stat.value}</p>
                           <p className="font-mono text-[9px] text-slate-500 font-bold uppercase tracking-widest">{stat.label}</p>
                         </div>
                       ))}
                    </div>

                    <div className="bg-[#12151c]/30 border border-dashed border-slate-800/40 rounded-none h-80 flex flex-col items-center justify-center text-center p-12 select-none">
                       <TrendingUp className="w-8 h-8 text-slate-700 mb-4" />
                       <p className="font-mono text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2 select-none">Platform Usage Metrics</p>
                       <p className="font-sans text-slate-400 text-sm max-w-xs font-normal select-none">Your recent lessons and tutor activity will appear here as you start learning.</p>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'analytics' && (
                  <motion.div 
                    key="analytics"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="space-y-12 select-none"
                  >
                    <div className="bg-[#12151c]/60 border-l border-slate-800/40 p-12 relative overflow-hidden select-none">
                      <div className="relative z-10 select-none">
                        <div className="flex items-center gap-2 mb-4">
                          <TrendingUp className="w-4 h-4 text-emerald-400 animate-pulse" />
                          <span className="font-mono text-[10px] font-bold text-emerald-400 uppercase tracking-widest leading-none">Analytics Hub</span>
                        </div>
                        <h1 className="font-serif text-4xl md:text-5xl font-bold tracking-tight mb-3 text-[#fbfbfc]">Tutor Analytics & Earnings</h1>
                        <p className="font-sans text-slate-400 font-medium select-none">Review your activity, earnings, reviews, and lesson dynamics.</p>
                      </div>
                    </div>

                    {/* Dashboard Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 select-none">
                       {[
                         { label: 'Weekly Earnings', value: '$2,510', icon: <DollarSign className="w-5 h-5" />, color: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' },
                         { label: 'Lessons Conducted', value: '28 / 2 canceled', icon: <BookOpen className="w-5 h-5" />, color: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' },
                         { label: 'Average rating', value: '4.95 / 5.0', icon: <Star className="w-5 h-5" />, color: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' },
                       ].map((stat, i) => (
                         <div key={i} className="bg-[#12151c]/40 border-l border-slate-800/30 p-8 flex flex-col items-start select-none">
                           <div className={`w-12 h-12 ${stat.color} rounded-none flex items-center justify-center mb-8`}>
                              {stat.icon}
                           </div>
                           <p className="font-serif text-3xl font-bold mb-2 text-[#fbfbfc]">{stat.value}</p>
                           <p className="font-mono text-[9px] text-slate-500 font-bold uppercase tracking-widest">{stat.label}</p>
                         </div>
                       ))}
                    </div>

                    {/* Chart section */}
                    <div className="bg-[#12151c]/60 border-l border-slate-800/40 p-12 select-none">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8 select-none">
                        <h3 className="font-serif text-2xl font-bold text-[#fbfbfc] select-none">Weekly Income Dynamic</h3>
                        <p className="font-mono text-[10px] text-emerald-400 font-bold uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/20 px-3 py-1">+14.2% Compared to last week</p>
                      </div>
                      <div className="h-80 w-full select-none">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={[
                            { name: 'Mon', income: 150 },
                            { name: 'Tue', income: 280 },
                            { name: 'Wed', income: 190 },
                            { name: 'Thu', income: 450 },
                            { name: 'Fri', income: 320 },
                            { name: 'Sat', income: 600 },
                            { name: 'Sun', income: 520 },
                          ]}>
                            <defs>
                              <linearGradient id="colorTutorIncome" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                            <XAxis dataKey="name" stroke="#475569" style={{ fontSize: '10px', fontFamily: 'monospace' }} />
                            <YAxis stroke="#475569" style={{ fontSize: '10px', fontFamily: 'monospace' }} />
                            <Tooltip contentStyle={{ backgroundColor: '#12151c', borderColor: '#334155', fontSize: '11px', fontFamily: 'sans-serif' }} />
                            <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorTutorIncome)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* New reviews & feedback */}
                    <div className="bg-[#12151c]/60 border-l border-slate-800/40 p-12 select-none">
                      <h3 className="font-serif text-2xl font-bold text-[#fbfbfc] mb-8 select-none">New Student Reviews</h3>
                      <div className="space-y-6 select-none">
                        {[
                          { author: 'Алексей С.', date: '2 hours ago', rating: 5, comment: 'Отличный преподаватель! Объясняет всё простыми словами, помог разобраться с интегралами за одно занятие. Очень рекомендую!' },
                          { author: 'Елена В.', date: 'Yesterday', rating: 5, comment: 'Профессиональный подход к обучению. Занятие прошло на одном дыхании, уже вижу свой прогресс.' },
                        ].map((review, i) => (
                          <div key={i} className="p-6 bg-[#0d0f14]/40 border border-slate-800/40 space-y-3">
                            <div className="flex items-center justify-between select-none">
                              <div>
                                <p className="font-serif text-base font-bold text-[#fbfbfc] leading-none mb-1">{review.author}</p>
                                <p className="font-mono text-[9px] text-slate-500 font-bold uppercase tracking-widest leading-none">{review.date}</p>
                              </div>
                              <div className="flex items-center gap-1 text-amber-400 select-none">
                                {[...Array(review.rating)].map((_, idx) => <Star key={idx} className="w-3.5 h-3.5 fill-current" />)}
                              </div>
                            </div>
                            <p className="font-sans text-slate-400 font-medium select-none text-sm leading-relaxed">{review.comment}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'messages' && (
                  <motion.div 
                    key="messages"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="bg-[#12151c]/60 border border-slate-800/40 overflow-hidden flex flex-col h-[700px] select-none"
                  >
                    <div className="flex h-full select-none">
                      {/* Conversations List */}
                      <div className="w-full md:w-80 border-r border-slate-800/40 flex flex-col bg-[#0d0f14]/40 select-none">
                        <div className="p-6 border-b border-slate-800/40 select-none">
                          <h2 className="font-serif text-2xl font-bold text-[#fbfbfc] mb-4">Inbox</h2>
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
                            <input 
                              type="text" 
                              placeholder="Search chats..."
                              className="w-full pl-9 pr-4 py-3 bg-[#0d0f14]/60 border-l border-slate-800/40 font-sans text-xs font-medium outline-none focus:border-emerald-500 transition-all text-slate-300 select-none"
                            />
                          </div>
                        </div>
                        <div className="flex-1 overflow-y-auto select-none">
                          {conversations.length > 0 ? (
                            conversations.map((conv) => {
                              const isActive = selectedConversation === conv.id;
                              
                              return (
                                <button
                                  key={conv.id}
                                  onClick={() => setSelectedConversation(conv.id)}
                                  className={`w-full p-6 flex items-center gap-4 transition-all border-b border-slate-800/30 text-left select-none ${isActive ? 'bg-emerald-500/5 border-l-2 border-emerald-400' : 'hover:bg-[#12151c]/30'}`}
                                >
                                  <div className="w-12 h-12 rounded-none overflow-hidden bg-[#0d0f14] border border-slate-800 flex-shrink-0 select-none">
                                    <img src={conv.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop'} alt={conv.name} className="w-full h-full object-cover select-none" />
                                  </div>
                                  <div className="flex-1 min-w-0 select-none">
                                     <div className="flex justify-between items-baseline select-none">
                                        <h4 className="font-serif text-base font-bold text-[#fbfbfc] truncate">{conv.name}</h4>
                                     </div>
                                     <p className="font-sans text-xs text-slate-500 font-normal truncate mt-1">{conv.lastMessage}</p>
                                  </div>
                                </button>
                              );
                            })
                          ) : (
                            <div className="p-8 text-center select-none">
                               <p className="font-mono text-[9px] text-slate-600 font-bold uppercase tracking-widest select-none">No active conversations</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Chat Messages */}
                      <div className="flex-1 flex flex-col bg-[#12151c]/20 select-none">
                         {selectedConversation ? (
                           <>
                              <div className="p-6 border-b border-slate-800/40 flex items-center justify-between bg-[#0d0f14]/40 select-none">
                                 <div className="flex items-center gap-4 select-none">
                                    <h3 className="font-serif text-lg font-bold text-[#fbfbfc]">Chat Thread</h3>
                                 </div>
                              </div>
                              <div className="flex-1 overflow-y-auto p-6 space-y-4 select-none">
                                 {isChatLoading ? (
                                    <div className="h-full flex items-center justify-center"><Loader2 className="w-5 h-5 animate-spin text-emerald-400" /></div>
                                 ) : chatMessages.length > 0 ? (
                                    chatMessages.map((msg: any) => {
                                       const isMe = msg.senderId === userId;
                                       const isAudio = msg.content && msg.content.startsWith('audio:');
                                       return (
                                          <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} select-none relative group`}>
                                             <div className={`max-w-[75%] p-4 rounded-none text-sm font-sans relative ${isMe ? 'bg-emerald-500/10 border-l-2 border-emerald-400 text-emerald-200' : 'bg-[#0d0f14] text-slate-300 border border-slate-800'}`}>
                                                {isAudio ? (
                                                  <audio src={msg.content.replace('audio:', '')} controls className="max-w-full outline-none" />
                                                ) : (
                                                  <p className="leading-relaxed select-none">{msg.content}</p>
                                                )}
                                                {isMe && (
                                                  <button
                                                    onClick={async () => {
                                                      if (!confirm('Are you sure you want to delete this message?')) return;
                                                      try {
                                                        const token = localStorage.getItem('token');
                                                        const res = await fetch(`http://localhost:3001/api/messages/${msg.id}`, {
                                                          method: 'DELETE',
                                                          headers: { 'Authorization': `Bearer ${token}` }
                                                        });
                                                        if (res.ok) {
                                                          queryClient.invalidateQueries({ queryKey: ['messages', selectedConversation] });
                                                          queryClient.invalidateQueries({ queryKey: ['conversations'] });
                                                        }
                                                      } catch (err) {
                                                        alert('Failed to delete message');
                                                      }
                                                    }}
                                                    className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-400 p-1 text-[10px] font-mono font-bold uppercase transition-opacity cursor-pointer select-none"
                                                    title="Delete message"
                                                  >
                                                    ✕
                                                  </button>
                                                )}
                                             </div>
                                          </div>
                                       );
                                    })
                                 ) : (
                                    <p className="text-center font-mono text-[9px] text-slate-600 font-bold uppercase tracking-widest select-none">Send a message to start conversation</p>
                                 )}
                              </div>
                              <form onSubmit={handleSendReply} className="p-6 bg-[#0d0f14]/40 border-t border-slate-800/40 select-none">
                                <div className="flex items-center gap-3 bg-[#0d0f14] border border-slate-800/60 p-2 rounded-none focus-within:border-emerald-500/50 transition-all select-none">
                                   <input 
                                     type="text" 
                                     value={newMessage}
                                     onChange={(e) => setNewMessage(e.target.value)}
                                     placeholder="Write reply..." 
                                     className="flex-1 pl-4 font-sans bg-transparent outline-none text-slate-200 text-sm select-none"
                                   />
                                   <button
                                      type="button"
                                      onClick={async () => {
                                         if (isRecording) {
                                            if (mediaRecorder) {
                                               mediaRecorder.stop();
                                               setIsRecording(false);
                                            }
                                         } else {
                                            try {
                                               const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                                               const recorder = new MediaRecorder(stream);
                                               const chunks: Blob[] = [];
                                               recorder.ondataavailable = (e) => {
                                                  if (e.data.size > 0) chunks.push(e.data);
                                               };
                                               recorder.onstop = async () => {
                                                  const audioBlob = new Blob(chunks, { type: 'audio/webm' });
                                                  const reader = new FileReader();
                                                  reader.onloadend = () => {
                                                     const base64 = reader.result as string;
                                                     sendMutation.mutate(`audio:${base64}`);
                                                  };
                                                  reader.readAsDataURL(audioBlob);
                                                  stream.getTracks().forEach(track => track.stop());
                                               };
                                               recorder.start();
                                               setMediaRecorder(recorder);
                                               setIsRecording(true);
                                            } catch (err) {
                                               alert('Cannot access microphone. Please allow microphone access in your browser.');
                                            }
                                         }
                                      }}
                                      className={`w-11 h-11 border rounded-none flex items-center justify-center transition-all select-none cursor-pointer ${isRecording ? 'bg-rose-500/20 border-rose-500/40 text-rose-400 animate-pulse' : 'bg-[#12151c] hover:bg-emerald-500/20 border-slate-800 text-slate-400 hover:text-emerald-400'}`}
                                      title={isRecording ? 'Click to stop recording and send' : 'Click to record a voice message'}
                                   >
                                      <Mic className="w-4 h-4" />
                                   </button>
                                   <button type="submit" disabled={sendMutation.isPending} className="w-11 h-11 bg-[#fbfbfc] hover:bg-emerald-400 text-[#0d0f14] rounded-none flex items-center justify-center transition-all select-none cursor-pointer">
                                      {sendMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                   </button>
                                </div>
                             </form>
                           </>
                         ) : (
                           <div className="flex-1 flex flex-col items-center justify-center text-center p-12 select-none">
                              <MessageCircle className="w-12 h-12 mb-6 text-emerald-400" />
                              <h3 className="font-serif text-3xl font-bold text-[#fbfbfc] tracking-tight mb-2 select-none">Your Conversations</h3>
                              <p className="max-w-xs font-sans text-sm font-normal text-slate-400 select-none">Select a chat from the left to view messages and start talking.</p>
                           </div>
                         )}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'settings' && (
                  <motion.div 
                    key="settings"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="space-y-12 select-none"
                  >
                    <div className="bg-[#12151c]/60 border-l border-slate-800/40 p-12 select-none">
                       <h2 className="font-serif text-3xl font-bold text-[#fbfbfc] mb-8 select-none">{t('editProfile' as TranslationKey)}</h2>
                       
                       <form onSubmit={handleSaveProfile} className="space-y-10 max-w-3xl select-none">
                          {/* Avatar Edit Section */}
                          <div className="flex flex-col sm:flex-row items-center gap-8 p-8 bg-[#0d0f14]/40 border border-slate-800/40 select-none">
                             <div className="relative group select-none">
                                <div className="w-32 h-32 rounded-none overflow-hidden border border-slate-800 bg-[#0d0f14] select-none">
                                   {profile.avatarUrl ? (
                                      <img src={profile.avatarUrl} alt="Avatar Preview" className="w-full h-full object-cover select-none" />
                                   ) : (
                                      <div className="w-full h-full bg-[#0d0f14] flex items-center justify-center text-emerald-400 select-none">
                                         <User className="w-10 h-10" />
                                      </div>
                                   )}
                                   <div 
                                      onClick={() => fileInputRef.current?.click()}
                                      className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer select-none"
                                   >
                                      <Upload className="w-6 h-6 text-[#fbfbfc]" />
                                   </div>
                                </div>
                             </div>
                             <div className="flex-1 space-y-4 w-full select-none">
                                <p className="font-serif text-lg font-bold text-[#fbfbfc] select-none">Profile Photo</p>
                                <div className="flex flex-wrap gap-3 select-none">
                                   <button 
                                      type="button"
                                      onClick={() => fileInputRef.current?.click()}
                                      className="px-6 py-3.5 bg-[#fbfbfc] text-[#0d0f14] font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-emerald-400 transition-all flex items-center gap-2 select-none cursor-pointer"
                                   >
                                      <Upload className="w-3.5 h-3.5" /> Upload New
                                   </button>
                                   <button 
                                      type="button"
                                      onClick={() => setProfile({...profile, avatarUrl: ''})}
                                      className="px-6 py-3.5 bg-[#0d0f14] border border-slate-800 text-slate-300 font-mono text-[10px] font-bold uppercase tracking-wider hover:border-slate-600 transition-all select-none"
                                   >
                                      Remove
                                   </button>
                                </div>
                                <p className="font-mono text-[9px] text-slate-600 font-bold uppercase tracking-widest select-none">JPG, GIF or PNG. Max size of 2MB.</p>
                             </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 select-none">
                             {/* Name */}
                             <div className="space-y-3 select-none">
                                <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2 select-none">
                                   <User className="w-3.5 h-3.5" /> {t('fullName' as TranslationKey)}
                                </label>
                                <input 
                                   type="text" 
                                   value={profile.name}
                                   onChange={(e) => setProfile({...profile, name: e.target.value})}
                                   className="w-full px-5 py-4 bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 outline-none font-sans font-medium transition-all text-slate-200 text-sm select-none"
                                />
                             </div>

                             {/* Email */}
                             <div className="space-y-3 select-none">
                                <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2 select-none">
                                   <Mail className="w-3.5 h-3.5" /> {t('email' as TranslationKey)}
                                </label>
                                <input 
                                   type="email" 
                                   disabled
                                   value={profile.email}
                                   className="w-full px-5 py-4 bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 outline-none font-sans font-medium transition-all text-slate-200 text-sm opacity-40 cursor-not-allowed select-none"
                                />
                             </div>

                             {/* Specialty */}
                             {isTeacher && (
                                <div className="space-y-3 md:col-span-2 select-none">
                                   <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2 select-none">
                                      <Briefcase className="w-3.5 h-3.5" /> {t('specialty' as TranslationKey)}
                                   </label>
                                   <input 
                                      type="text" 
                                      value={profile.specialty}
                                      onChange={(e) => setProfile({...profile, specialty: e.target.value})}
                                      className="w-full px-5 py-4 bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 outline-none font-sans font-medium transition-all text-slate-200 text-sm select-none"
                                   />
                                </div>
                             )}

                             {/* Bio */}
                             <div className="space-y-3 md:col-span-2 select-none">
                                <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2 select-none">
                                   <FileText className="w-3.5 h-3.5" /> {t('bio' as TranslationKey)}
                                </label>
                                <textarea 
                                   rows={4}
                                   value={profile.bio}
                                   onChange={(e) => setProfile({...profile, bio: e.target.value})}
                                   className="w-full px-5 py-4 bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 outline-none font-sans font-medium transition-all text-slate-200 text-sm resize-none select-none"
                                />
                             </div>

                             {/* Video URL (For All Users) */}
                             <div className="space-y-5 md:col-span-2 select-none">
                                <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2 select-none">
                                   <Video className="w-3.5 h-3.5" /> {t('videoUrl' as TranslationKey)}
                                </label>
                                <div className="relative select-none">
                                   <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                   <input 
                                      type="text" 
                                      placeholder={t('videoPlaceholder' as TranslationKey)}
                                      value={profile.videoUrl}
                                      onChange={(e) => setProfile({...profile, videoUrl: e.target.value})}
                                      className="w-full pl-12 pr-5 py-4 bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 outline-none font-sans font-medium transition-all text-slate-200 text-sm select-none"
                                   />
                                </div>

                                {/* Video Preview Panel */}
                                <AnimatePresence>
                                   {embedUrl && (
                                      <motion.div 
                                         initial={{ opacity: 0, scale: 0.95 }}
                                         animate={{ opacity: 1, scale: 1 }}
                                         exit={{ opacity: 0, scale: 0.95 }}
                                         className="relative aspect-video w-full max-w-xl mx-auto rounded-none overflow-hidden border-2 border-slate-800 bg-black mt-4 select-none"
                                      >
                                         <iframe 
                                            src={embedUrl}
                                            className="w-full h-full"
                                            allow="autoplay; encrypted-media"
                                            allowFullScreen
                                         ></iframe>
                                         <div className="absolute top-4 left-4 px-3 py-1 bg-emerald-400 text-[#0d0f14] text-[9px] font-mono font-bold uppercase tracking-widest select-none">
                                            Preview
                                         </div>
                                      </motion.div>
                                   )}
                                </AnimatePresence>
                                {!embedUrl && profile.videoUrl && (
                                   <p className="font-mono text-[9px] font-bold text-rose-400 uppercase tracking-wide flex items-center gap-2 px-4 py-3 bg-rose-500/5 border border-rose-500/20 select-none">
                                      <ShieldAlert className="w-3.5 h-3.5" /> Invalid video URL. Please use a standard YouTube or Vimeo link.
                                   </p>
                                )}
                             </div>

                             {/* Rate */}
                             {isTeacher && (
                                <div className="space-y-3 select-none">
                                   <label className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2 select-none">
                                      <DollarSign className="w-3.5 h-3.5" /> {t('hourlyRate' as TranslationKey)}
                                   </label>
                                   <input 
                                      type="number" 
                                      value={profile.hourlyRate}
                                      onChange={(e) => setProfile({...profile, hourlyRate: parseInt(e.target.value)})}
                                      className="w-full px-5 py-4 bg-[#0d0f14] border border-slate-800 focus:border-emerald-500 outline-none font-sans font-medium transition-all text-slate-200 text-sm select-none"
                                   />
                                </div>
                             )}
                          </div>

                          <div className="pt-4 flex items-center gap-6 select-none">
                             <button 
                                type="submit"
                                disabled={isSaving}
                                className="px-10 py-5 bg-[#fbfbfc] hover:bg-emerald-400 text-[#0d0f14] font-mono font-bold text-[11px] uppercase tracking-wider transition-all flex items-center gap-3 disabled:opacity-50 select-none cursor-pointer"
                             >
                                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                <span>{t('saveChanges' as TranslationKey)}</span>
                             </button>

                             {showSuccess && (
                                <motion.div 
                                   initial={{ opacity: 0, x: -20 }}
                                   animate={{ opacity: 1, x: 0 }}
                                   className="flex items-center gap-2 text-emerald-400 font-mono text-[10px] uppercase font-bold tracking-wider"
                                >
                                   <CheckCircle2 className="w-4 h-4" />
                                   <span>{t('profileUpdated' as TranslationKey)}</span>
                                </motion.div>
                             )}
                          </div>
                       </form>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
