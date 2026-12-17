import mongoose from 'mongoose';

export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed', 'Cancelled'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];

const studyTaskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [200, 'Task title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject is required'],
      index: true,
    },
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      default: null,
    },
    // Stored as YYYY-MM-DD for timezone-safe calendar matching + Date for range queries
    scheduledDate: {
      type: String,
      required: [true, 'Scheduled date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Scheduled date must be in YYYY-MM-DD format'],
      index: true,
    },
    startTime: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: (val) => val === '' || /^([01]\d|2[0-3]):([0-5]\d)$/.test(val),
        message: 'Start time must be in HH:mm (24h) format',
      },
    },
    estimatedMinutes: {
      type: Number,
      required: [true, 'Estimated duration is required'],
      min: [5, 'Duration must be at least 5 minutes'],
      max: [480, 'Duration cannot exceed 480 minutes'],
      default: 45,
    },
    priority: {
      type: String,
      enum: TASK_PRIORITIES,
      default: 'Medium',
    },
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: 'Pending',
      index: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

studyTaskSchema.index({ userId: 1, scheduledDate: 1, status: 1 });

const StudyTask = mongoose.model('StudyTask', studyTaskSchema);

export default StudyTask;
