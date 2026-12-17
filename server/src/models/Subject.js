import mongoose from 'mongoose';

export const SUBJECT_COLORS = [
  '#7c3aed', // Violet (Brand)
  '#4f46e5', // Indigo
  '#2563eb', // Blue
  '#0ea5e9', // Sky
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#ec4899', // Pink
  '#14b8a6', // Teal
];

const subjectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: [120, 'Subject name cannot exceed 120 characters'],
    },
    code: {
      type: String,
      required: [true, 'Subject code is required'],
      trim: true,
      uppercase: true,
      maxlength: [20, 'Subject code cannot exceed 20 characters'],
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be between 1 and 8'],
      max: [8, 'Semester must be between 1 and 8'],
    },
    credits: {
      type: Number,
      required: [true, 'Credits are required'],
      min: [0.5, 'Credits must be at least 0.5'],
      max: [20, 'Credits cannot exceed 20'],
      default: 4,
    },
    facultyName: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Faculty name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    color: {
      type: String,
      trim: true,
      default: '#7c3aed',
      match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Color must be a valid hex code'],
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
  },
  {
    timestamps: true,
  }
);

subjectSchema.index({ userId: 1, semester: 1 });
subjectSchema.index({ userId: 1, code: 1, semester: 1 });

const Subject = mongoose.model('Subject', subjectSchema);

export default Subject;
