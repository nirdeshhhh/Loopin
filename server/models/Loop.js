import mongoose from 'mongoose';

const loopSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a title for the loop'],
      trim: true,
      maxlength: [50, 'Title can not be more than 50 characters']
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
      maxlength: [500, 'Description can not be more than 500 characters']
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: ['Fitness', 'Coding', 'Reading', 'Mindfulness', 'Productivity', 'Other']
    },
    creator: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true
    },
    participants: [{
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    }],
    isActive: {
      type: Boolean,
      default: true
    },
    durationDays: {
      type: Number,
      required: [true, 'Please specify the duration of the loop in days'],
      default: 30
    },
    // Emoji used as the visual identity for the loop card
    coverEmoji: {
      type: String,
      default: '🔁',
    },
    // Optional tags for better discoverability
    tags: [{ type: String, lowercase: true, trim: true }],
    // When the loop officially started (defaults to creation date)
    startDate: {
      type: Date,
      default: Date.now,
    },
    // Visibility: public loops appear in Explore, private loops are invite-only
    visibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'public',
    },
  },
  {
    timestamps: true,
  }
);

// Create index for search
loopSchema.index({ title: 'text', description: 'text', category: 'text' });

const Loop = mongoose.model('Loop', loopSchema);
export default Loop;
