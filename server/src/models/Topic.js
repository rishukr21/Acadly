import mongoose from 'mongoose';

export const TOPIC_STATUSES = ['Not Started', 'In Progress', 'Completed', 'Needs Revision'];
export const TOPIC_PRIORITIES = ['Low', 'Medium', 'High'];
export const TOPIC_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const topicSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
      index: true,
    },
    unitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Unit',
      required: true,
      index: true,
    },
    chapterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chapter',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Topic name is required'],
      trim: true,
      maxlength: [200, 'Topic name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    priority: {
      type: String,
      enum: TOPIC_PRIORITIES,
      default: 'Medium',
    },
    difficulty: {
      type: String,
      enum: TOPIC_DIFFICULTIES,
      default: 'Medium',
    },
    estimatedMinutes: {
      type: Number,
      min: [5, 'Estimated duration must be at least 5 minutes'],
      max: [600, 'Estimated duration cannot exceed 600 minutes'],
      default: 45,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [5000, 'Notes cannot exceed 5000 characters'],
    },
    status: {
      type: String,
      enum: TOPIC_STATUSES,
      default: 'Not Started',
      index: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    order: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

topicSchema.index({ chapterId: 1, order: 1 });
topicSchema.index({ userId: 1, subjectId: 1, status: 1 });

const Topic = mongoose.model('Topic', topicSchema);

export default Topic;
