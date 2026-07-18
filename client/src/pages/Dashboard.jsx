/**
 * Dashboard — the main app hub.
 * Shows: user stats bar, explore/my-loops tabs, loop grid, and activity feed.
 */
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Compass, TrendingUp, User as UserIcon, Search, Filter, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

import Navbar from '../components/Navbar';
import LoopCard from '../components/LoopCard';
import CreateLoopModal from '../components/CreateLoopModal';
import StatsBar from '../components/StatsBar';
import ActivityFeed from '../components/ActivityFeed';

// ── Category filter options ─────────────────────────
const CATEGORIES = ['All', 'Fitness', 'Coding', 'Reading', 'Mindfulness', 'Productivity', 'Other'];

// ── Empty state component ───────────────────────────
const EmptyState = ({ tab, onCreateLoop }) => (
  <div className="card p-12 text-center animate-fade-in">
    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-brand mb-6 animate-float">
      <Compass className="w-10 h-10 text-white" />
    </div>
    <h3 className="text-2xl font-black mb-2">
      {tab === 'explore' ? 'No loops found' : "You haven't joined any loops yet"}
    </h3>
    <p className="text-zinc-500 dark:text-zinc-400 mb-8 max-w-sm mx-auto leading-relaxed">
      {tab === 'explore'
        ? 'Be the first to start a movement. Launch a loop and invite your crew.'
        : 'Discover trending loops in Explore or create your own challenge to get started.'}
    </p>
    {onCreateLoop ? (
      <button onClick={onCreateLoop} className="btn-gradient px-8 py-3 text-base">
        🚀 Create a Loop
      </button>
    ) : (
      <Link to="/login" className="btn-gradient px-8 py-3 text-base inline-block">
        Sign in to Create
      </Link>
    )}
  </div>
);

// ── Grid skeleton ────────────────────────────────────
const GridSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
    {[1, 2, 3, 4, 5, 6].map((i) => (
      <div key={i} className="card p-5 space-y-4 h-52 animate-pulse">
        <div className="flex items-start gap-3">
          <div className="skeleton w-12 h-12 rounded-2xl" />
          <div className="skeleton h-5 w-20 rounded-full" />
        </div>
        <div className="skeleton h-6 w-3/4 rounded-lg" />
        <div className="skeleton h-4 w-full rounded-lg" />
        <div className="skeleton h-4 w-5/6 rounded-lg" />
      </div>
    ))}
  </div>
);

// ─────────────────────────────────────────────────────
const Dashboard = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('explore');
  const [allLoops, setAllLoops] = useState([]);
  const [feed, setFeed] = useState([]);
  const [stats, setStats] = useState(null);
  const [loopsLoading, setLoopsLoading] = useState(true);
  const [feedLoading, setFeedLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch loops whenever search/category changes
  useEffect(() => {
    fetchLoops();
  }, [debouncedSearch, selectedCategory]);

  // Fetch feed + stats when user changes (login/logout)
  useEffect(() => {
    if (user) {
      fetchFeed();
      fetchStats();
    }
  }, [user]);

  const fetchLoops = async () => {
    setLoopsLoading(true);
    try {
      const params = { limit: 24 };
      if (debouncedSearch) params.search = debouncedSearch;
      if (selectedCategory !== 'All') params.category = selectedCategory;
      const res = await api.get('/loops', { params });
      setAllLoops(res.data.data);
    } catch (err) {
      console.error('Failed to fetch loops', err);
    } finally {
      setLoopsLoading(false);
    }
  };

  const fetchFeed = async () => {
    setFeedLoading(true);
    try {
      const res = await api.get('/feed?limit=15');
      setFeed(res.data.data);
    } catch (err) {
      console.error('Failed to fetch feed', err);
    } finally {
      setFeedLoading(false);
    }
  };

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const res = await api.get('/feed/stats');
      setStats(res.data.data);
    } catch (err) {
      console.error('Failed to fetch stats', err);
    } finally {
      setStatsLoading(false);
    }
  };

  const handleJoinLoop = async (loopId) => {
    try {
      await api.put(`/loops/${loopId}/join`);
      fetchLoops();
      if (user) { fetchFeed(); fetchStats(); }
    } catch (err) {
      console.error('Failed to join loop', err);
    }
  };

  const handleLeaveLoop = async (loopId) => {
    try {
      await api.put(`/loops/${loopId}/leave`);
      fetchLoops();
      if (user) { fetchFeed(); fetchStats(); }
    } catch (err) {
      console.error('Failed to leave loop', err);
    }
  };

  const onLoopCreated = (newLoop) => {
    setActiveTab('my-loops');
    fetchLoops();
    if (user) fetchStats();
  };

  // Compute displayed loops from the tab
  const displayedLoops = activeTab === 'my-loops' && user
    ? allLoops.filter((loop) => {
        const userId = user._id || user.id;
        const isParticipant = loop.participants?.some(
          (p) => (p._id || p)?.toString() === userId?.toString()
        );
        const isCreator = (loop.creator?._id || loop.creator)?.toString() === userId?.toString();
        return isParticipant || isCreator;
      })
    : allLoops;

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  const hasActiveFilters = searchQuery || selectedCategory !== 'All';

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <Navbar onCreateLoop={user ? () => setIsCreateModalOpen(true) : null} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── Welcome header ── */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl sm:text-4xl font-black mb-1">
            {user
              ? <>Welcome back, <span className="text-gradient">{user.name?.split(' ')[0]}</span> 👋</>
              : <>Welcome to <span className="text-gradient">Loop</span> 👋</>
            }
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400">
            {user
              ? 'Ready to crush your goals today? 🎯'
              : 'The social accountability platform for Gen Z builders.'}
          </p>
        </div>

        {/* ── Stats bar (auth only) ── */}
        {user && <StatsBar stats={stats} loading={statsLoading} />}

        {/* ── Main layout: Loops + Feed ── */}
        <div className="flex gap-6 flex-col xl:flex-row">

          {/* ── LOOPS SECTION ── */}
          <div className="flex-1 min-w-0">

            {/* Tab + Search + Filter row */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">

              {/* Tabs */}
              <div className="tab-container shrink-0">
                <button
                  onClick={() => setActiveTab('explore')}
                  className={`tab-item ${activeTab === 'explore' ? 'tab-item-active' : ''}`}
                >
                  <TrendingUp className="w-3.5 h-3.5" /> Explore
                </button>
                <button
                  onClick={() => {
                    if (!user) { return; }
                    setActiveTab('my-loops');
                  }}
                  className={`tab-item ${activeTab === 'my-loops' ? 'tab-item-active' : ''}`}
                >
                  <UserIcon className="w-3.5 h-3.5" /> My Loops
                </button>
              </div>

              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search loops..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input pl-10 pr-4 h-10 text-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Category filter pills */}
            <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1 scrollbar-hide">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                    selectedCategory === cat
                      ? 'bg-gradient-brand text-white shadow-glow-purple'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-danger bg-danger/10 hover:bg-danger/20 transition-colors"
                >
                  <X className="w-3 h-3" /> Clear
                </button>
              )}
            </div>

            {/* Loop grid */}
            {loopsLoading ? (
              <GridSkeleton />
            ) : displayedLoops.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3 gap-5">
                {displayedLoops.map((loop) => (
                  <LoopCard
                    key={loop._id}
                    loop={loop}
                    onJoin={handleJoinLoop}
                    onLeave={handleLeaveLoop}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                tab={activeTab}
                onCreateLoop={user ? () => setIsCreateModalOpen(true) : null}
              />
            )}
          </div>

          {/* ── FEED SIDEBAR (auth + desktop) ── */}
          {user && (
            <div className="w-full xl:w-80 shrink-0">
              <ActivityFeed feed={feed} loading={feedLoading} />
            </div>
          )}
        </div>
      </main>

      {/* Create loop modal */}
      <CreateLoopModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={onLoopCreated}
      />
    </div>
  );
};

export default Dashboard;
