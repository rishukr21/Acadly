import mongoose from 'mongoose';

export const EXAM_TYPES = ['Mid Semester', 'End Semester', 'Practical', 'Internal', 'Other'];

const examSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Exam title is required'],
      trim: true,
      maxlength: [150, 'Exam title cannot exceed 150 characters'],
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject is required'],
      index: true,
    },
    examType: {
      type: String,
      enum: EXAM_TYPES,
      default: 'End Semester',
    },
    // YYYY-MM-DD + HH:mm + resolved ISO timestamp for consistent countdowns
    examDate: {
      type: String,
      required: [true, 'Exam date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Exam date must be in YYYY-MM-DD format'],
      index: true,
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Start time must be in HH:mm (24h) format'],
    },
    examDateTime: {
      type: Date,
      required: true,
      index: true,
    },
    durationMinutes: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [15, 'Duration must be at least 15 minutes'],
      max: [480, 'Duration cannot exceed 480 minutes'],
      default: 180,
    },
    maxMarks: {
      type: Number,
      min: [1, 'Max marks must be at least 1'],
      max: [1000, 'Max marks cannot exceed 1000'],
      default: null,
    },
    venue: {
      type: String,
      trim: true,
      default: '',
      maxlength: [150, 'Venue cannot exceed 150 characters'],
    },
    instructions: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Instructions cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

examSchema.index({ userId: 1, examDateTime: 1 });

const Exam = mongoose.model('Exam', examSchema);

export default Exam;
