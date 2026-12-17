import mongoose from 'mongoose';

const unitSchema = new mongoose.Schema(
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
    title: {
      type: String,
      required: [true, 'Unit title is required'],
      trim: true,
      maxlength: [150, 'Unit title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Unit description cannot exceed 500 characters'],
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

unitSchema.index({ subjectId: 1, order: 1 });

const Unit = mongoose.model('Unit', unitSchema);

export default Unit;
