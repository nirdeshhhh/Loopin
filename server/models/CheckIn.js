import mongoose from 'mongoose';

const checkInSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    loop: {
      type: mongoose.Schema.ObjectId,
      ref: 'Loop',
      required: true,
    },
    // Optional note the user can attach to their check-in
    note: {
      type: String,
      maxlength: [280, 'Note cannot be more than 280 characters'],
      default: '',
    },
    // Store only the date portion (YYYY-MM-DD) to enforce one check-in per day
    date: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index: one check-in per user per loop per day
checkInSchema.index({ user: 1, loop: 1, date: 1 }, { unique: true });

// Index for fast feed queries (latest check-ins across loops)
checkInSchema.index({ loop: 1, createdAt: -1 });
checkInSchema.index({ user: 1, createdAt: -1 });

const CheckIn = mongoose.model('CheckIn', checkInSchema);
export default CheckIn;
