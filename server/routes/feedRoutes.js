import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getActivityFeed,
  getPublicFeed,
  getUserStats,
} from '../controllers/checkInController.js';

const router = express.Router();

// GET /api/feed — personalized feed (auth required)
router.get('/', protect, getActivityFeed);

// GET /api/feed/public — public feed (no auth required)
router.get('/public', getPublicFeed);

// GET /api/feed/stats — current user's overall stats
router.get('/stats', protect, getUserStats);

export default router;
