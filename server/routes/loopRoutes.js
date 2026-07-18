import express from 'express';
import {
  getLoops,
  getLoop,
  createLoop,
  updateLoop,
  deleteLoop,
  joinLoop,
  leaveLoop,
} from '../controllers/loopController.js';
import {
  checkInToLoop,
  getLoopCheckIns,
  getStreakStats,
} from '../controllers/checkInController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Core CRUD
router.route('/').get(getLoops).post(protect, createLoop);

router
  .route('/:id')
  .get(getLoop)
  .put(protect, updateLoop)
  .delete(protect, deleteLoop);

// Participation
router.route('/:id/join').put(protect, joinLoop);
router.route('/:id/leave').put(protect, leaveLoop);

// Check-ins & Streaks
router.route('/:id/checkin').post(protect, checkInToLoop);
router.route('/:id/checkins').get(getLoopCheckIns);
router.route('/:id/streak').get(protect, getStreakStats);

export default router;
