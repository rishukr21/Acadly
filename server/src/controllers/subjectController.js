import Subject from '../models/Subject.js';
import Unit from '../models/Unit.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';
import StudyTask from '../models/StudyTask.js';
import Exam from '../models/Exam.js';
import { calculateTopicStats } from '../utils/progressCalculator.js';
import { successResponse, errorResponse } from '../utils/responseHandler.js';

/**
 * Helper to enrich subjects with unit/chapter/topic counts, progress stats,
 * linked task/exam counts (for safe delete warning), and next upcoming exam date.
 */
export const enrichSubjectsWithStats = async (userId, subjects) => {
  if (!subjects.length) return [];

  const subjectIds = subjects.map((s) => s._id);
  const now = new Date();

  const [units, chapters, topics, tasks, exams] = await Promise.all([
    Unit.find({ userId, subjectId: { $in: subjectIds } }).select('_id subjectId').lean(),
    Chapter.find({ userId, subjectId: { $in: subjectIds } }).select('_id subjectId').lean(),
    Topic.find({ userId, subjectId: { $in: subjectIds } }).select('_id subjectId status').lean(),
    StudyTask.find({ userId, subjectId: { $in: subjectIds } }).select('_id subjectId').lean(),
    Exam.find({ userId, subjectId: { $in: subjectIds } })
      .sort({ examDateTime: 1 })
      .select('_id subjectId title examDate startTime examDateTime examType')
      .lean(),
  ]);

  return subjects.map((subject) => {
    const sid = subject._id.toString();
    const subjectUnits = units.filter((u) => u.subjectId.toString() === sid);
    const subjectChapters = chapters.filter((c) => c.subjectId.toString() === sid);
    const subjectTopics = topics.filter((t) => t.subjectId.toString() === sid);
    const subjectTasks = tasks.filter((t) => t.subjectId.toString() === sid);
    const subjectExams = exams.filter((e) => e.subjectId.toString() === sid);
    const nextExam = subjectExams.find((e) => new Date(e.examDateTime) >= now) || null;

    const stats = calculateTopicStats(subjectTopics);

    return {
      ...subject,
      totalUnits: subjectUnits.length,
      totalChapters: subjectChapters.length,
      linkedTasksCount: subjectTasks.length,
      linkedExamsCount: subjectExams.length,
      nextExam: nextExam
        ? {
            _id: nextExam._id,
            title: nextExam.title,
            examDate: nextExam.examDate,
            startTime: nextExam.startTime,
            examDateTime: nextExam.examDateTime,
            examType: nextExam.examType,
          }
        : null,
      ...stats,
    };
  });
};

/**
 * @route   GET /api/subjects
 * @desc    List all subjects for authenticated user (with optional search/filter/sort)
 * @access  Protected
 */
export const getSubjects = async (req, res, next) => {
  try {
    const { search = '', semester, difficulty, sort = 'recent' } = req.query;

    const query = { userId: req.user._id };

    if (semester && semester !== 'all') {
      const semNum = Number(semester);
      if (!Number.isNaN(semNum)) {
        query.semester = semNum;
      }
    }

    if (difficulty && difficulty !== 'all') {
      query.difficulty = difficulty;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ name: regex }, { code: regex }, { facultyName: regex }];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'name') sortObj = { name: 1 };
    else if (sort === 'code') sortObj = { code: 1 };
    else if (sort === 'semester') sortObj = { semester: 1, name: 1 };
    else if (sort === 'credits') sortObj = { credits: -1 };

    const subjects = await Subject.find(query).sort(sortObj).lean();
    let enriched = await enrichSubjectsWithStats(req.user._id, subjects);

    if (sort === 'progress_desc') {
      enriched = enriched.sort((a, b) => b.progressPercentage - a.progressPercentage);
    } else if (sort === 'progress_asc') {
      enriched = enriched.sort((a, b) => a.progressPercentage - b.progressPercentage);
    }

    return successResponse(res, 'Subjects retrieved successfully', {
      subjects: enriched,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/subjects
 * @desc    Create a new subject
 * @access  Protected
 */
export const createSubject = async (req, res, next) => {
  try {
    const { name, code, semester, credits, facultyName, description, color, difficulty } = req.body;

    const normalizedCode = code.trim().toUpperCase();
    const existing = await Subject.findOne({
      userId: req.user._id,
      code: normalizedCode,
      semester: Number(semester),
    });

    if (existing) {
      return errorResponse(
        res,
        `Subject with code ${normalizedCode} already exists in Semester ${semester}.`,
        400
      );
    }

    const subject = await Subject.create({
      userId: req.user._id,
      name: name.trim(),
      code: normalizedCode,
      semester: Number(semester),
      credits: credits !== undefined ? Number(credits) : 4,
      facultyName: facultyName?.trim() || '',
      description: description?.trim() || '',
      color: color || '#7c3aed',
      difficulty: difficulty || 'Medium',
    });

    const [enriched] = await enrichSubjectsWithStats(req.user._id, [subject.toObject()]);

    return successResponse(
      res,
      'Subject added successfully',
      { subject: enriched },
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/subjects/:id
 * @desc    Get single subject with full hierarchical syllabus tree & stats
 * @access  Protected
 */
export const getSubjectById = async (req, res, next) => {
  try {
    const subject = await Subject.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();

    if (!subject) {
      return errorResponse(res, 'Subject not found.', 404);
    }

    const [units, chapters, topics, exams, tasksCount] = await Promise.all([
      Unit.find({ userId: req.user._id, subjectId: subject._id }).sort({ order: 1, createdAt: 1 }).lean(),
      Chapter.find({ userId: req.user._id, subjectId: subject._id }).sort({ order: 1, createdAt: 1 }).lean(),
      Topic.find({ userId: req.user._id, subjectId: subject._id }).sort({ order: 1, createdAt: 1 }).lean(),
      Exam.find({ userId: req.user._id, subjectId: subject._id }).sort({ examDateTime: 1 }).lean(),
      StudyTask.countDocuments({ userId: req.user._id, subjectId: subject._id }),
    ]);

    const now = new Date();
    const nextExam = exams.find((e) => new Date(e.examDateTime) >= now) || null;
    const subjectStats = calculateTopicStats(topics);

    const syllabusTree = units.map((unit) => {
      const unitTopics = topics.filter((t) => t.unitId.toString() === unit._id.toString());
      const unitChapters = chapters
        .filter((c) => c.unitId.toString() === unit._id.toString())
        .map((chapter) => {
          const chapterTopics = unitTopics.filter(
            (t) => t.chapterId.toString() === chapter._id.toString()
          );
          return {
            ...chapter,
            topics: chapterTopics,
            ...calculateTopicStats(chapterTopics),
          };
        });

      return {
        ...unit,
        chapters: unitChapters,
        ...calculateTopicStats(unitTopics),
      };
    });

    return successResponse(res, 'Subject details retrieved successfully', {
      subject: {
        ...subject,
        ...subjectStats,
        totalUnits: units.length,
        totalChapters: chapters.length,
        linkedExamsCount: exams.length,
        linkedTasksCount: tasksCount,
        nextExam,
      },
      units: syllabusTree,
      exams,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/subjects/:id
 * @desc    Update subject details
 * @access  Protected
 */
export const updateSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!subject) {
      return errorResponse(res, 'Subject not found.', 404);
    }

    const { name, code, semester, credits, facultyName, description, color, difficulty } = req.body;

    const nextCode = code !== undefined ? code.trim().toUpperCase() : subject.code;
    const nextSemester = semester !== undefined ? Number(semester) : subject.semester;

    if (nextCode !== subject.code || nextSemester !== subject.semester) {
      const duplicate = await Subject.findOne({
        _id: { $ne: subject._id },
        userId: req.user._id,
        code: nextCode,
        semester: nextSemester,
      });
      if (duplicate) {
        return errorResponse(
          res,
          `Another subject with code ${nextCode} already exists in Semester ${nextSemester}.`,
          400
        );
      }
    }

    if (name !== undefined) subject.name = name.trim();
    subject.code = nextCode;
    subject.semester = nextSemester;
    if (credits !== undefined) subject.credits = Number(credits);
    if (facultyName !== undefined) subject.facultyName = facultyName.trim();
    if (description !== undefined) subject.description = description.trim();
    if (color !== undefined) subject.color = color;
    if (difficulty !== undefined) subject.difficulty = difficulty;

    await subject.save();
    const [enriched] = await enrichSubjectsWithStats(req.user._id, [subject.toObject()]);

    return successResponse(res, 'Subject updated successfully', {
      subject: enriched,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/subjects/:id
 * @desc    Safely delete a subject and cascade-delete all linked units, chapters, topics, study tasks, and exams
 * @access  Protected
 */
export const deleteSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!subject) {
      return errorResponse(res, 'Subject not found.', 404);
    }

    const filter = { userId: req.user._id, subjectId: subject._id };

    const [deletedUnits, deletedChapters, deletedTopics, deletedTasks, deletedExams] =
      await Promise.all([
        Unit.deleteMany(filter),
        Chapter.deleteMany(filter),
        Topic.deleteMany(filter),
        StudyTask.deleteMany(filter),
        Exam.deleteMany(filter),
      ]);

    await subject.deleteOne();

    return successResponse(res, 'Subject and associated records deleted successfully', {
      deleted: {
        subjectId: subject._id,
        units: deletedUnits.deletedCount,
        chapters: deletedChapters.deletedCount,
        topics: deletedTopics.deletedCount,
        tasks: deletedTasks.deletedCount,
        exams: deletedExams.deletedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};
