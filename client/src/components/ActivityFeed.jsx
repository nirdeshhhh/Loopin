/**
 * ActivityFeed — real-time style feed of recent check-ins across loops.
 * Shown on the Dashboard for authenticated users.
 */
import { formatDistanceToNow } from '../utils/dateUtils';
import { CheckCircle2, Flame, Zap } from 'lucide-react';

// Individual feed item
const FeedItem = ({ item, index }) => {
  const userName = item.user?.name || 'Someone';
  const userInitial = userName.charAt(0).toUpperCase();
  const loopEmoji = item.loop?.coverEmoji || '🔁';
  const loopTitle = item.loop?.title || 'a loop';
  const note = item.note;
  const timeAgo = formatDistanceToNow(item.createdAt);

  return (
    <div
      className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors duration-150 animate-fade-in"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* Avatar */}
      <div className="w-9 h-9 rounded-full bg-gradient-brand flex items-center justify-center text-white font-bold text-sm shrink-0 overflow-hidden">
        {item.user?.avatar ? (
          <img src={item.user.avatar} alt={userName} className="w-full h-full object-cover" />
        ) : (
          userInitial
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm leading-snug">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">{userName}</span>
          <span className="text-zinc-500 dark:text-zinc-400"> checked in to </span>
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            {loopEmoji} {loopTitle}
          </span>
        </p>
        {note && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 italic line-clamp-1">
            "{note}"
          </p>
        )}
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">{timeAgo}</p>
      </div>

      {/* Check-in icon */}
      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
    </div>
  );
};

// Feed skeleton loader
const FeedSkeleton = () => (
  <div className="space-y-2">
    {[1, 2, 3, 4, 5].map((i) => (
      <div key={i} className="flex items-start gap-3 p-3.5">
        <div className="skeleton w-9 h-9 rounded-full shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-3.5 w-3/4" />
          <div className="skeleton h-3 w-1/3" />
        </div>
      </div>
    ))}
  </div>
);

// Empty state
const FeedEmpty = () => (
  <div className="py-10 text-center">
    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-brand mb-4 animate-float">
      <Zap className="w-7 h-7 text-white" />
    </div>
    <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
      No activity yet
    </p>
    <p className="text-xs text-zinc-500 dark:text-zinc-400">
      Join loops and start checking in daily to see activity here.
    </p>
  </div>
);

const ActivityFeed = ({ feed, loading }) => {
  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <Flame className="w-4.5 h-4.5 text-amber-500" />
          <h2 className="section-title">Activity Feed</h2>
        </div>
        <span className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Live</span>
      </div>

      {/* Feed body */}
      <div className="px-2 pb-2 max-h-96 overflow-y-auto">
        {loading ? (
          <FeedSkeleton />
        ) : feed.length > 0 ? (
          <div className="pt-1">
            {feed.map((item, index) => (
              <FeedItem key={item._id} item={item} index={index} />
            ))}
          </div>
        ) : (
          <FeedEmpty />
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;
