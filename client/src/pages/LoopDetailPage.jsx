/**
 * LoopDetailPage — full detail view for a single loop.
 * Shows: loop info, streak stats, daily check-in button with confetti,
 * member list, and check-in history.
 */
import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Users, Clock, Flame, CheckCircle2,
  Calendar, Lock, Globe, Trash2, Share2
} from 'lucide-react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow, formatDate } from '../utils/dateUtils';

// ── Confetti burst on check-in ──────────────────────
const CONFETTI_COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e'];

const spawnConfetti = (container) => {
  if (!container) return;
  for (let i = 0; i < 20; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-particle';
    el.style.left = `${30 + Math.random() * 40}%`;
    el.style.top = `${30 + Math.random() * 20}%`;
    el.style.backgroundColor = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    el.style.animationDelay = `${Math.random() * 300}ms`;
    el.style.width = el.style.height = `${6 + Math.random() * 6}px`;
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    container.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }
};

// ── Skeleton loader ──────────────────────────────────
const PageSkeleton = () => (
  <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 animate-pulse">
    <div className="skeleton h-8 w-48 rounded-xl" />
    <div className="card p-6 space-y-4">
      <div className="skeleton h-12 w-12 rounded-2xl" />
      <div className="skeleton h-8 w-64 rounded-lg" />
      <div className="skeleton h-4 w-full rounded-lg" />
      <div className="skeleton h-4 w-3/4 rounded-lg" />
    </div>
  </div>
);

// ── Category colors ──────────────────────────────────
const CAT_CLASS = {
  Fitness: 'badge-green', Coding: 'badge-purple', Reading: 'badge-cyan',
  Mindfulness: 'badge-fire', Productivity: 'badge-purple', Other: 'badge-gray',
};

// ── Check-in history item ─────────────────────────────
const CheckInItem = ({ item }) => (
  <div className="flex items-start gap-3 py-3 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
    <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center text-white text-xs font-bold shrink-0 overflow-hidden">
      {item.user?.avatar
        ? <img src={item.user.avatar} alt="" className="w-full h-full object-cover" />
        : item.user?.name?.charAt(0) || '?'}
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">{item.user?.name}</p>
        <span className="text-xs text-zinc-400 shrink-0">{formatDistanceToNow(item.createdAt)}</span>
      </div>
      {item.note && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 italic">"{item.note}"</p>
      )}
    </div>
    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
  </div>
);

// ─────────────────────────────────────────────────────
const LoopDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const confettiRef = useRef(null);

  const [loop, setLoop] = useState(null);
  const [checkIns, setCheckIns] = useState([]);
  const [streak, setStreak] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [note, setNote] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const userId = user?._id || user?.id;

  useEffect(() => {
    fetchData();
  }, [id, user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [loopRes, checkInsRes] = await Promise.all([
        api.get(`/loops/${id}`),
        api.get(`/loops/${id}/checkins?limit=20`),
      ]);
      setLoop(loopRes.data.data);
      setCheckIns(checkInsRes.data.data);

      // Fetch streak if authenticated
      if (user) {
        try {
          const streakRes = await api.get(`/loops/${id}/streak`);
          setStreak(streakRes.data.data);
        } catch (_) {
          // Not a participant — no streak
        }
      }
    } catch (err) {
      setError('Failed to load loop');
    } finally {
      setLoading(false);
    }
  };

  const isParticipant = loop && user && loop.participants?.some(
    (p) => (p._id || p)?.toString() === userId?.toString()
  );
  const isCreator = loop && user && (
    (loop.creator?._id || loop.creator)?.toString() === userId?.toString()
  );

  const handleJoinLeave = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      if (isParticipant) {
        await api.put(`/loops/${id}/leave`);
      } else {
        await api.put(`/loops/${id}/join`);
      }
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  const handleCheckIn = async () => {
    if (!user) { navigate('/login'); return; }
    setCheckingIn(true);
    setError('');
    try {
      const res = await api.post(`/loops/${id}/checkin`, { note: note.trim() });
      setStreak(res.data.streak);
      setNote('');
      setShowNoteInput(false);
      setSuccessMsg('🔥 Checked in! Keep the streak alive!');
      setTimeout(() => setSuccessMsg(''), 4000);
      spawnConfetti(confettiRef.current);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Check-in failed');
    } finally {
      setCheckingIn(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this loop? This cannot be undone.')) return;
    try {
      await api.delete(`/loops/${id}`);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <Navbar />
      <PageSkeleton />
    </div>
  );

  if (!loop) return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <Navbar />
      <div className="flex flex-col items-center justify-center py-32 text-center px-4">
        <p className="text-4xl mb-4">😕</p>
        <h2 className="text-2xl font-bold mb-2">Loop not found</h2>
        <Link to="/" className="btn-primary mt-4">← Back to Dashboard</Link>
      </div>
    </div>
  );

  const emoji = loop.coverEmoji || '🔁';
  const catClass = CAT_CLASS[loop.category] || 'badge-gray';

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Back nav */}
        <Link to="/" className="btn-ghost mb-6 inline-flex px-0">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ─── LEFT COLUMN (main info + check-in) ─── */}
          <div className="lg:col-span-2 space-y-5">

            {/* Loop hero card */}
            <div className="card p-6 animate-fade-in">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-4xl shadow-sm">
                  {emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className={catClass}>{loop.category}</span>
                    <span className="badge badge-gray">
                      {loop.visibility === 'private'
                        ? <><Lock className="w-3 h-3" /> Private</>
                        : <><Globe className="w-3 h-3" /> Public</>
                      }
                    </span>
                  </div>
                  <h1 className="text-2xl font-black leading-tight">{loop.title}</h1>
                </div>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                {loop.description}
              </p>

              {/* Meta row */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400 pb-5 border-b border-zinc-100 dark:border-zinc-800 mb-5">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> {loop.durationDays} days
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" /> {loop.participants?.length ?? 0} participants
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" /> Started {formatDate(loop.startDate || loop.createdAt)}
                </span>
                <span className="flex items-center gap-1.5">
                  by <strong className="text-zinc-700 dark:text-zinc-300">{loop.creator?.name}</strong>
                </span>
              </div>

              {/* ── Check-in section ── */}
              {user && isParticipant && (
                <div className="relative" ref={confettiRef}>
                  {successMsg && (
                    <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-sm font-semibold animate-bounce-in">
                      {successMsg}
                    </div>
                  )}
                  {error && (
                    <div className="mb-4 px-4 py-3 rounded-xl bg-danger/10 text-danger text-sm font-semibold">
                      {error}
                    </div>
                  )}

                  {streak?.checkedInToday ? (
                    <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                          ✅ Already checked in today!
                        </p>
                        <p className="text-xs text-emerald-600 dark:text-emerald-500">
                          Come back tomorrow to keep your streak alive.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {showNoteInput && (
                        <input
                          type="text"
                          maxLength={280}
                          placeholder="Add a note to your check-in (optional)..."
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          className="input animate-fade-in"
                        />
                      )}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={handleCheckIn}
                          disabled={checkingIn}
                          className="btn-gradient flex-1 py-3 text-base disabled:opacity-60"
                        >
                          {checkingIn ? (
                            <span className="inline-flex items-center gap-2">
                              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              Checking in...
                            </span>
                          ) : (
                            '🔥 Check In Today'
                          )}
                        </button>
                        <button
                          onClick={() => setShowNoteInput((p) => !p)}
                          className="btn-ghost px-3 py-3 text-xs"
                        >
                          + Note
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Join prompt for non-participants */}
              {user && !isParticipant && !isCreator && (
                <button onClick={handleJoinLeave} className="btn-gradient w-full py-3 text-base">
                  Join this Loop
                </button>
              )}
              {!user && (
                <Link to="/login" className="btn-gradient w-full py-3 text-base block text-center">
                  Sign in to Join
                </Link>
              )}

              {/* Creator actions */}
              {isCreator && (
                <div className="flex items-center gap-2 mt-4">
                  <button onClick={handleDelete} className="btn-danger text-xs">
                    <Trash2 className="w-3.5 h-3.5" /> Delete Loop
                  </button>
                </div>
              )}
            </div>

            {/* Check-in history */}
            <div className="card p-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
              <h2 className="section-title mb-4">Recent Check-ins</h2>
              {checkIns.length > 0 ? (
                <div>
                  {checkIns.map((item) => (
                    <CheckInItem key={item._id} item={item} />
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <p className="text-3xl mb-2">📭</p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    No check-ins yet. Be the first!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ─── RIGHT COLUMN (streak stats + members) ─── */}
          <div className="space-y-5">

            {/* Streak stats */}
            {user && streak && (
              <div className="card p-5 animate-fade-in">
                <h2 className="section-title mb-4 flex items-center gap-2">
                  <Flame className="w-4.5 h-4.5 text-amber-500" /> Your Streak
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Current', value: streak.currentStreak, suffix: '🔥' },
                    { label: 'Longest', value: streak.longestStreak, suffix: '⭐' },
                    { label: 'Check-ins', value: streak.totalCheckIns, suffix: '✅' },
                    { label: 'Today', value: streak.checkedInToday ? 'Done' : 'Pending', suffix: streak.checkedInToday ? '✅' : '⏳' },
                  ].map(({ label, value, suffix }) => (
                    <div key={label} className="bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-3 text-center">
                      <p className="text-2xl font-black mb-0.5">{value} {suffix}</p>
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Participants */}
            <div className="card p-5 animate-slide-up" style={{ animationDelay: '150ms' }}>
              <h2 className="section-title mb-4 flex items-center gap-2">
                <Users className="w-4.5 h-4.5" /> Members
                <span className="ml-auto badge-gray">{loop.participants?.length ?? 0}</span>
              </h2>
              <div className="space-y-2.5">
                {loop.participants?.slice(0, 8).map((p) => {
                  const name = p.name || 'User';
                  const isThisCreator = (p._id || p)?.toString() === (loop.creator?._id || loop.creator)?.toString();
                  return (
                    <div key={p._id || p} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center text-white text-xs font-bold overflow-hidden shrink-0">
                        {p.avatar
                          ? <img src={p.avatar} alt={name} className="w-full h-full object-cover" />
                          : name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium">{name}</span>
                      {isThisCreator && <span className="badge-purple ml-auto text-xs">Owner</span>}
                    </div>
                  );
                })}
                {loop.participants?.length > 8 && (
                  <p className="text-xs text-zinc-400 pt-1">+{loop.participants.length - 8} more</p>
                )}
              </div>

              {/* Join/Leave for side panel */}
              {user && !isCreator && (
                <button
                  onClick={handleJoinLeave}
                  className={`w-full mt-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isParticipant
                      ? 'btn-danger'
                      : 'btn-primary'
                  }`}
                >
                  {isParticipant ? 'Leave Loop' : 'Join Loop'}
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoopDetailPage;
