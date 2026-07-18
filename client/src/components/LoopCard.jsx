/**
 * LoopCard — rich card showing loop details with streak badge, participant count,
 * category pill, creator info, and join/leave interaction.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Clock, Flame, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Category → color mapping
const CATEGORY_COLORS = {
  Fitness:      'badge-green',
  Coding:       'badge-purple',
  Reading:      'badge-cyan',
  Mindfulness:  'badge-fire',
  Productivity: 'badge-purple',
  Other:        'badge-gray',
};

// Category → default emoji if loop has none
const CATEGORY_EMOJIS = {
  Fitness:      '💪',
  Coding:       '💻',
  Reading:      '📚',
  Mindfulness:  '🧘',
  Productivity: '⚡',
  Other:        '🔁',
};

const LoopCard = ({ loop, onJoin, onLeave, userStreak }) => {
  const { user } = useAuth();
  const [isActionLoading, setIsActionLoading] = useState(false);

  const userId = user?._id || user?.id;

  // Handle populated vs. unpopulated participants
  const isParticipant = user && loop.participants.some(
    (p) => (p._id || p)?.toString() === userId?.toString()
  );
  const isCreator = user && (
    (loop.creator?._id || loop.creator)?.toString() === userId?.toString()
  );

  const emoji = loop.coverEmoji || CATEGORY_EMOJIS[loop.category] || '🔁';
  const categoryClass = CATEGORY_COLORS[loop.category] || 'badge-gray';

  const handleAction = async () => {
    setIsActionLoading(true);
    try {
      if (isParticipant && !isCreator) await onLeave(loop._id);
      else await onJoin(loop._id);
    } finally {
      setIsActionLoading(false);
    }
  };

  // Streak for this user in this loop (passed from parent if available)
  const streak = userStreak?.currentStreak ?? 0;
  const checkedInToday = userStreak?.checkedInToday ?? false;

  return (
    <div className="card-glass-hover p-5 flex flex-col h-full group">

      {/* Top row — emoji + category + duration */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-2xl shadow-sm group-hover:scale-110 transition-transform duration-300">
            {emoji}
          </div>
          <span className={categoryClass}>{loop.category}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {/* Streak badge */}
          {streak > 0 && (
            <span className="streak-badge animate-bounce-in">
              <Flame className="w-3 h-3" /> {streak}
            </span>
          )}
          {/* Duration */}
          <span className="badge badge-gray">
            <Clock className="w-3 h-3" /> {loop.durationDays}d
          </span>
        </div>
      </div>

      {/* Title & Description */}
      <Link to={`/loops/${loop._id}`} className="block mb-3 flex-1">
        <h3 className="font-bold text-lg leading-snug line-clamp-1 mb-1.5 group-hover:text-primary dark:group-hover:text-primary-light transition-colors">
          {loop.title}
        </h3>
        <p className="text-sm text-text-light-muted dark:text-text-dark-muted line-clamp-2 leading-relaxed">
          {loop.description}
        </p>
      </Link>

      {/* Bottom row — creator + participants + action */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800 mt-auto gap-2">
        {/* Creator + participants */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-7 h-7 rounded-full bg-gradient-brand flex items-center justify-center text-white text-xs font-bold shrink-0 overflow-hidden">
            {loop.creator?.avatar ? (
              <img src={loop.creator.avatar} alt={loop.creator.name} className="w-full h-full object-cover" />
            ) : (
              loop.creator?.name?.charAt(0) || '?'
            )}
          </div>
          <div className="flex items-center gap-1 text-sm text-text-light-muted dark:text-text-dark-muted">
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span className="font-medium">{loop.participants?.length ?? 0}</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {/* View detail arrow */}
          <Link
            to={`/loops/${loop._id}`}
            className="p-1.5 rounded-lg text-zinc-400 dark:text-zinc-600 hover:text-primary dark:hover:text-primary-light hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </Link>

          {/* Join / Leave / Owner badge */}
          {user && !isCreator && (
            <button
              onClick={handleAction}
              disabled={isActionLoading}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 active:scale-95 ${
                isParticipant
                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400'
                  : 'btn-primary text-xs py-1.5 px-3.5'
              } disabled:opacity-50`}
            >
              {isActionLoading ? '...' : isParticipant ? 'Leave' : 'Join'}
            </button>
          )}
          {isCreator && (
            <span className="badge-gray text-xs px-3 py-1.5 rounded-xl font-semibold">
              Owner
            </span>
          )}
          {!user && (
            <Link
              to="/login"
              className="btn-primary text-xs py-1.5 px-3.5"
            >
              Join
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoopCard;
