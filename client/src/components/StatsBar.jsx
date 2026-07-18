/**
 * StatsBar — horizontal dashboard stat cards showing user metrics.
 * Shows total loops joined, active streaks, total check-ins, and loops created.
 */
import { Flame, Target, CheckSquare, Star } from 'lucide-react';

const StatCard = ({ icon: Icon, value, label, gradient, loading }) => (
  <div className="card p-5 flex items-center gap-4 animate-fade-in">
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${gradient}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div>
      {loading ? (
        <>
          <div className="skeleton h-7 w-12 mb-1" />
          <div className="skeleton h-3 w-20" />
        </>
      ) : (
        <>
          <p className="text-2xl font-black tracking-tight">{value}</p>
          <p className="text-xs font-medium text-text-light-muted dark:text-text-dark-muted uppercase tracking-wider">{label}</p>
        </>
      )}
    </div>
  </div>
);

const StatsBar = ({ stats, loading }) => {
  const items = [
    {
      icon: Target,
      value: stats?.loopsJoined ?? 0,
      label: 'Loops Joined',
      gradient: 'bg-gradient-brand',
    },
    {
      icon: Flame,
      value: stats?.bestCurrentStreak ?? 0,
      label: 'Best Streak',
      gradient: 'bg-gradient-fire',
    },
    {
      icon: CheckSquare,
      value: stats?.totalCheckIns ?? 0,
      label: 'Check-ins',
      gradient: 'bg-gradient-success',
    },
    {
      icon: Star,
      value: stats?.loopsCreated ?? 0,
      label: 'Created',
      gradient: 'bg-gradient-to-br from-purple-500 to-pink-500',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
      {items.map((item) => (
        <StatCard key={item.label} {...item} loading={loading} />
      ))}
    </div>
  );
};

export default StatsBar;
