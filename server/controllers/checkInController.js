import CheckIn from '../models/CheckIn.js';
import Loop from '../models/Loop.js';
import { calculateStreak, getTodayString } from '../utils/streakUtils.js';

// @desc    Check in to a loop (once per day)
// @route   POST /api/loops/:id/checkin
// @access  Private
export const checkInToLoop = async (req, res) => {
  try {
    const loop = await Loop.findById(req.params.id);

    if (!loop) {
      return res.status(404).json({ success: false, message: 'Loop not found' });
    }

    // User must be a participant to check in
    const isParticipant = loop.participants.some(
      (p) => p.toString() === req.user.id
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You must join this loop before checking in',
      });
    }

    const today = getTodayString();

    // Try to create — will fail with duplicate key error if already checked in today
    const checkIn = await CheckIn.create({
      user: req.user.id,
      loop: req.params.id,
      note: req.body.note || '',
      date: today,
    });

    // Compute fresh streak stats after the new check-in
    const streakData = await calculateStreak(req.user.id, req.params.id);

    res.status(201).json({
      success: true,
      message: 'Checked in successfully!',
      data: checkIn,
      streak: streakData,
    });
  } catch (error) {
    // MongoDB duplicate key error code = 11000
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already checked in today!',
      });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all check-ins for a loop (with pagination)
// @route   GET /api/loops/:id/checkins
// @access  Public
export const getLoopCheckIns = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const checkIns = await CheckIn.find({ loop: req.params.id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await CheckIn.countDocuments({ loop: req.params.id });

    res.status(200).json({
      success: true,
      count: checkIns.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: checkIns,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get streak stats for a specific user in a specific loop
// @route   GET /api/loops/:id/streak
// @access  Private
export const getStreakStats = async (req, res) => {
  try {
    const loop = await Loop.findById(req.params.id);
    if (!loop) {
      return res.status(404).json({ success: false, message: 'Loop not found' });
    }

    const streakData = await calculateStreak(req.user.id, req.params.id);

    res.status(200).json({ success: true, data: streakData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get activity feed — latest check-ins across all loops a user participates in
// @route   GET /api/feed
// @access  Private
export const getActivityFeed = async (req, res) => {
  try {
    const { page = 1, limit = 15 } = req.query;
    const skip = (page - 1) * limit;

    // Find all loops the current user is part of
    const userLoops = await Loop.find({ participants: req.user.id }).select('_id');
    const loopIds = userLoops.map((l) => l._id);

    if (loopIds.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        total: 0,
        data: [],
      });
    }

    // Get latest check-ins across those loops
    const feed = await CheckIn.find({ loop: { $in: loopIds } })
      .populate('user', 'name avatar')
      .populate('loop', 'title coverEmoji category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await CheckIn.countDocuments({ loop: { $in: loopIds } });

    res.status(200).json({
      success: true,
      count: feed.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: feed,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get global/public activity feed (for non-authenticated users)
// @route   GET /api/feed/public
// @access  Public
export const getPublicFeed = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // Only show check-ins from public loops
    const publicLoops = await Loop.find({ visibility: 'public' }).select('_id');
    const publicLoopIds = publicLoops.map((l) => l._id);

    const feed = await CheckIn.find({ loop: { $in: publicLoopIds } })
      .populate('user', 'name avatar')
      .populate('loop', 'title coverEmoji category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await CheckIn.countDocuments({ loop: { $in: publicLoopIds } });

    res.status(200).json({
      success: true,
      count: feed.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: feed,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get a user's overall stats (total check-ins, loops joined, best streak)
// @route   GET /api/feed/stats
// @access  Private
export const getUserStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Total check-ins by the user
    const totalCheckIns = await CheckIn.countDocuments({ user: userId });

    // Loops the user participates in
    const loopsJoined = await Loop.countDocuments({ participants: userId });
    const loopsCreated = await Loop.countDocuments({ creator: userId });

    // Find best current streak across all loops
    const userLoops = await Loop.find({ participants: userId }).select('_id');
    let bestCurrentStreak = 0;
    let totalActiveStreaks = 0;

    for (const loop of userLoops) {
      const { currentStreak } = await calculateStreak(userId, loop._id);
      if (currentStreak > 0) totalActiveStreaks++;
      if (currentStreak > bestCurrentStreak) bestCurrentStreak = currentStreak;
    }

    res.status(200).json({
      success: true,
      data: {
        totalCheckIns,
        loopsJoined,
        loopsCreated,
        bestCurrentStreak,
        totalActiveStreaks,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
