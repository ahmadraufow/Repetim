'use client';
import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Calendar, Clock, CheckCircle, XCircle, RefreshCw, User, Bell, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function NotificationsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const role = typeof window !== 'undefined' ? localStorage.getItem('userRole') : null;
    setUserRole(role);

    if (!token) {
      setError('You are not authorized. Please log in.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('http://localhost:3001/api/bookings/my', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error('Failed to fetch bookings');
      }

      const data = await res.json();
      setBookings(Array.isArray(data.data) ? data.data : []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error loading bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateStatus = async (bookingId: string, newStatus: 'ACCEPTED' | 'REJECTED') => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) return;

    setUpdatingId(bookingId);
    try {
      const res = await fetch(`http://localhost:3001/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || 'Failed to update booking status');
      }

      // Re-fetch or locally modify status
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b))
      );
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Unable to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center">
        <Header />
        <div className="flex flex-col items-center space-y-4 pt-32">
          <RefreshCw className="w-12 h-12 text-primary animate-spin" />
          <p className="text-muted font-bold text-lg tracking-wide">Loading Notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground transition-all duration-300">
      <Header />
      <main className="pt-32 pb-20 container mx-auto px-6">
        {/* Hero Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-12 gap-6 bg-card border border-border/40 p-8 rounded-[2.5rem] shadow-sm">
          <div className="space-y-1">
            <h1 className="text-4xl font-black flex items-center gap-3 tracking-tight">
              <Bell className="w-8 h-8 text-[#10b981]" />
              Notifications
            </h1>
            <p className="text-muted font-medium text-base">
              {userRole === 'STUDENT'
                ? 'Your sent booking requests and their status updates.'
                : 'Manage incoming booking requests from students.'}
            </p>
          </div>
          <button
            onClick={() => {
              setLoading(true);
              fetchBookings();
            }}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-surface border border-border text-foreground hover:bg-card hover:border-primary/40 rounded-xl transition-all font-black text-xs tracking-widest uppercase self-start md:self-center"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>

        {error ? (
          <div className="p-8 bg-rose-500/10 border border-rose-500/20 rounded-[2rem] text-center max-w-lg mx-auto">
            <XCircle className="w-12 h-12 text-rose-400 mx-auto mb-4" />
            <p className="text-rose-400 font-bold mb-4">{error}</p>
            <a href="/login" className="text-foreground hover:text-primary transition-all underline font-bold text-sm">
              Log in to continue
            </a>
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-16 bg-surface/40 backdrop-blur-md border border-border/40 rounded-[3rem] text-center max-w-2xl mx-auto shadow-sm">
            <Bell className="w-16 h-16 text-muted/30 mx-auto mb-6" />
            <h3 className="text-2xl font-black mb-2 tracking-tight">No Notifications Yet</h3>
            <p className="text-muted font-medium max-w-sm mx-auto mb-8">
              {userRole === 'STUDENT'
                ? "You haven't made any bookings yet. Browse tutors and choose a subject to get started."
                : "No incoming requests right now. Students' booking requests will appear here."}
            </p>
            {userRole === 'STUDENT' && (
              <a
                href="/search"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#10b981] text-[#0d0f14] rounded-2xl hover:brightness-110 transition-all font-black tracking-wider uppercase text-xs shadow-lg shadow-[#10b981]/20"
              >
                Find Tutors <ArrowRight className="w-4 h-4" />
              </a>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence>
              {bookings.map((booking: any) => {
                const bDate = new Date(booking.date);
                const isPending = booking.status === 'PENDING';
                const isAccepted = booking.status === 'ACCEPTED';
                const isRejected = booking.status === 'REJECTED';

                const contactPerson = userRole === 'STUDENT' ? booking.tutor : booking.student;
                const personName =
                  contactPerson && (contactPerson.firstName || contactPerson.lastName)
                    ? `${contactPerson.firstName || ''} ${contactPerson.lastName || ''}`.trim()
                    : contactPerson?.email || 'Unknown User';

                return (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`bg-card border border-border rounded-[2.5rem] p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group ${
                      isAccepted ? 'border-emerald-500/20' : isRejected ? 'border-rose-500/20' : ''
                    }`}
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full pointer-events-none group-hover:bg-primary/10 transition-colors duration-500" />
                    <div>
                      {/* Person Details */}
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-surface border border-border flex items-center justify-center font-black text-primary text-base shadow-sm group-hover:scale-105 transition-all">
                          {contactPerson?.avatarUrl ? (
                            <img
                              src={contactPerson.avatarUrl}
                              alt="Avatar"
                              className="w-full h-full object-cover rounded-2xl"
                            />
                          ) : (
                            personName[0]?.toUpperCase() || 'U'
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-black tracking-widest text-muted uppercase">
                            {userRole === 'STUDENT' ? 'Tutor' : 'Student'}
                          </p>
                          <p className="text-base font-black tracking-tight">{personName}</p>
                          <p className="text-xs text-muted font-medium">{contactPerson?.email}</p>
                        </div>
                      </div>

                      <hr className="border-border/40 my-4" />

                      {/* Booking Details */}
                      <div className="space-y-4 mb-6">
                        <p className="text-xs font-black text-[#10b981] tracking-widest uppercase">
                          {booking.subject?.name || 'Subject Trial'}
                        </p>

                        <div className="flex items-center gap-3 text-sm text-foreground/80 font-medium">
                          <Calendar className="w-4 h-4 text-[#10b981] flex-shrink-0" />
                          <span>
                            {bDate.toLocaleDateString(undefined, {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-sm text-foreground/80 font-medium">
                          <Clock className="w-4 h-4 text-[#10b981] flex-shrink-0" />
                          <span>
                            {bDate.toLocaleTimeString(undefined, {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                            {' • '}
                            {booking.durationMinutes} mins
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action & Status Section */}
                    <div>
                      <hr className="border-border/40 my-4" />
                      <div className="flex items-center justify-between gap-4 mt-2">
                        {/* Status tag */}
                        <div
                          className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-full border ${
                            isAccepted
                              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                              : isRejected
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                              : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                          }`}
                        >
                          {booking.status}
                        </div>

                        {/* If tutor and pending, show action buttons */}
                        {userRole === 'TUTOR' && isPending && (
                          <div className="flex gap-2">
                            <button
                              disabled={updatingId === booking.id}
                              onClick={() => updateStatus(booking.id, 'ACCEPTED')}
                              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-sm shadow-emerald-500/20 hover:scale-105 active:scale-95 disabled:opacity-40"
                            >
                              Accept
                            </button>
                            <button
                              disabled={updatingId === booking.id}
                              onClick={() => updateStatus(booking.id, 'REJECTED')}
                              className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-sm shadow-rose-500/20 hover:scale-105 active:scale-95 disabled:opacity-40"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
