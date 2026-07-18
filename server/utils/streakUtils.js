import CheckIn from '../models/CheckIn.js';

/**
 * Calculates the current streak and longest streak for a user in a loop.
 * A streak is the number of consecutive days with at least one check-in.
 *
 * @param {string} userId - The user's MongoDB ObjectId
 * @param {string} loopId - The loop's MongoDB ObjectId
 * @returns {{ currentStreak: number, longestStreak: number, totalCheckIns: number, checkedInToday: boolean }}
 */
export const calculateStreak = async (userId, loopId) => {
  // Fetch all check-in dates for this user in this loop, sorted newest first
  const checkIns = await CheckIn.find({ user: userId, loop: loopId })
    .select('date')
    .sort({ date: -1 })
    .lean();

  const totalCheckIns = checkIns.length;

  if (totalCheckIns === 0) {
    return { currentStreak: 0, longestStreak: 0, totalCheckIns: 0, checkedInToday: false };
  }

  // Get today's date string in YYYY-MM-DD (in UTC to stay consistent with stored dates)
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  const checkedInToday = checkIns[0].date === today;

  // Deduplicate & sort descending
  const uniqueDates = [...new Set(checkIns.map((c) => c.date))].sort().reverse();

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  // Walk through dates and find streaks
  for (let i = 0; i < uniqueDates.length; i++) {
    if (i === 0) {
      // Streak must start today or yesterday to be "current"
      if (uniqueDates[i] === today || uniqueDates[i] === yesterday) {
        currentStreak = 1;
        tempStreak = 1;
      } else {
        // Streak broken — only compute longest
        currentStreak = 0;
        tempStreak = 1;
      }
    } else {
      const prevDate = new Date(uniqueDates[i - 1]);
      const currDate = new Date(uniqueDates[i]);
      const diffDays = Math.round((prevDate - currDate) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        tempStreak++;
        if (currentStreak > 0) currentStreak++; // only increment if streak is still alive
      } else {
        // Streak broken — reset temp
        tempStreak = 1;
      }
    }

    if (tempStreak > longestStreak) longestStreak = tempStreak;
  }

  return { currentStreak, longestStreak, totalCheckIns, checkedInToday };
};

/**
 * Returns today's date as a YYYY-MM-DD string (UTC).
 */
export const getTodayString = () => new Date().toISOString().split('T')[0];
