import Exam from '../models/Exam.js';
import Subject from '../models/Subject.js';
import Topic from '../models/Topic.js';
import { calculateTopicStats } from '../utils/progressCalculator.js';
import { successResponse, errorResponse } from '../utils/responseHandler.js';

const buildExamDateTime = (examDate, startTime, providedIso) => {
  if (providedIso) {
    const parsed = new Date(providedIso);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date(`${examDate}T${startTime}:00`);
};

const enrichExamsWithSyllabusProgress = async (userId, exams) => {
  if (!exams.length) return [];

  const subjectIds = [...new Set(exams.map((e) => (e.subjectId?._id || e.subjectId).toString()))];
  const topics = await Topic.find({ userId, subjectId: { $in: subjectIds } })
    .select('subjectId status')
    .lean();

  const progressBySubject = {};
  for (const sid of subjectIds) {
    const subTopics = topics.filter((t) => t.subjectId.toString() === sid);
    progressBySubject[sid] = calculateTopicStats(subTopics);
  }

  const now = Date.now();
  return exams.map((exam) => {
    const sid = (exam.subjectId?._id || exam.subjectId).toString();
    const stats = progressBySubject[sid] || calculateTopicStats([]);
    const targetMs = new Date(exam.examDateTime).getTime();
    const isPast = targetMs <= now;

    return {
      ...exam,
      isPast,
      subjectProgress: stats,
    };
  });
};

/**
 * @route   GET /api/exams
 * @desc    List all examinations sorted chronologically with syllabus completion %
 * @access  Protected
 */
export const getExams = async (req, res, next) => {
  try {
    const { subjectId, examType } = req.query;
    const query = { userId: req.user._id };

    if (subjectId && subjectId !== 'all') query.subjectId = subjectId;
    if (examType && examType !== 'all') query.examType = examType;

    const exams = await Exam.find(query)
      .populate('subjectId', 'name code color semester')
      .sort({ examDateTime: 1 })
      .lean();

    const enriched = await enrichExamsWithSyllabusProgress(req.user._id, exams);

    return successResponse(res, 'Examinations retrieved successfully', {
      exams: enriched,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/exams
 * @desc    Create a new examination
 * @access  Protected
 */
export const createExam = async (req, res, next) => {
  try {
    const {
      title,
      subjectId,
      examType,
      examDate,
      startTime,
      examDateTime,
      durationMinutes,
      maxMarks,
      venue,
      instructions,
    } = req.body;

    const subject = await Subject.findOne({ _id: subjectId, userId: req.user._id });
    if (!subject) {
      return errorResponse(res, 'Selected subject was not found.', 404);
    }

    const resolvedDateTime = buildExamDateTime(examDate, startTime, examDateTime);
    if (Number.isNaN(resolvedDateTime.getTime())) {
      return errorResponse(res, 'Invalid examination date or time.', 400);
    }

    const exam = await Exam.create({
      userId: req.user._id,
      title: title.trim(),
      subjectId: subject._id,
      examType: examType || 'End Semester',
      examDate,
      startTime,
      examDateTime: resolvedDateTime,
      durationMinutes: Number(durationMinutes) || 180,
      maxMarks: maxMarks ? Number(maxMarks) : null,
      venue: venue?.trim() || '',
      instructions: instructions?.trim() || '',
    });

    const populated = await Exam.findById(exam._id)
      .populate('subjectId', 'name code color semester')
      .lean();
    const [enriched] = await enrichExamsWithSyllabusProgress(req.user._id, [populated]);

    return successResponse(res, 'Examination scheduled successfully', { exam: enriched }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/exams/:id
 * @desc    Get single examination
 * @access  Protected
 */
export const getExamById = async (req, res, next) => {
  try {
    const exam = await Exam.findOne({ _id: req.params.id, userId: req.user._id })
      .populate('subjectId', 'name code color semester')
      .lean();

    if (!exam) {
      return errorResponse(res, 'Examination not found.', 404);
    }

    const [enriched] = await enrichExamsWithSyllabusProgress(req.user._id, [exam]);
    return successResponse(res, 'Examination retrieved', { exam: enriched });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/exams/:id
 * @desc    Update an examination
 * @access  Protected
 */
export const updateExam = async (req, res, next) => {
  try {
    const exam = await Exam.findOne({ _id: req.params.id, userId: req.user._id });
    if (!exam) {
      return errorResponse(res, 'Examination not found.', 404);
    }

    const {
      title,
      subjectId,
      examType,
      examDate,
      startTime,
      examDateTime,
      durationMinutes,
      maxMarks,
      venue,
      instructions,
    } = req.body;

    if (subjectId !== undefined) {
      const subject = await Subject.findOne({ _id: subjectId, userId: req.user._id });
      if (!subject) {
        return errorResponse(res, 'Selected subject was not found.', 404);
      }
      exam.subjectId = subject._id;
    }

    if (title !== undefined) exam.title = title.trim();
    if (examType !== undefined) exam.examType = examType;
    if (examDate !== undefined) exam.examDate = examDate;
    if (startTime !== undefined) exam.startTime = startTime;
    if (examDate !== undefined || startTime !== undefined || examDateTime !== undefined) {
      const resolved = buildExamDateTime(exam.examDate, exam.startTime, examDateTime);
      if (Number.isNaN(resolved.getTime())) {
        return errorResponse(res, 'Invalid examination date or time.', 400);
      }
      exam.examDateTime = resolved;
    }
    if (durationMinutes !== undefined) exam.durationMinutes = Number(durationMinutes);
    if (maxMarks !== undefined) exam.maxMarks = maxMarks ? Number(maxMarks) : null;
    if (venue !== undefined) exam.venue = venue.trim();
    if (instructions !== undefined) exam.instructions = instructions.trim();

    await exam.save();

    const populated = await Exam.findById(exam._id)
      .populate('subjectId', 'name code color semester')
      .lean();
    const [enriched] = await enrichExamsWithSyllabusProgress(req.user._id, [populated]);

    return successResponse(res, 'Examination updated successfully', { exam: enriched });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/exams/:id
 * @desc    Delete an examination
 * @access  Protected
 */
export const deleteExam = async (req, res, next) => {
  try {
    const exam = await Exam.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!exam) {
      return errorResponse(res, 'Examination not found.', 404);
    }

    return successResponse(res, 'Examination deleted successfully', { deletedId: exam._id });
  } catch (error) {
    next(error);
  }
};
