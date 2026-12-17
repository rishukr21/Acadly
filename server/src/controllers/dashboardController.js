import Subject from '../models/Subject.js';
import Topic from '../models/Topic.js';
import StudyTask from '../models/StudyTask.js';
import Exam from '../models/Exam.js';
import {
  calculateTopicStats,
  calculateWeightedOverallProgress,
} from '../utils/progressCalculator.js';
import { isTaskOverdue } from './taskController.js';
import { successResponse } from '../utils/responseHandler.js';

/**
 * @route   GET /api/dashboard/summary
 * @desc    Aggregate real Phase 2 metrics for the authenticated student dashboard
 * @access  Protected
 */
export const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    const defaultDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
    const defaultTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const todayDate = /^\d{4}-\d{2}-\d{2}$/.test(req.query.clientDate || '')
      ? req.query.clientDate
      : defaultDate;
    const currentTime = /^([01]\d|2[0-3]):([0-5]\d)$/.test(req.query.clientTime || '')
      ? req.query.clientTime
      : defaultTime;

    const [subjects, topics, todayTasksRaw, upcomingExamsRaw] = await Promise.all([
      Subject.find({ userId }).sort({ semester: 1, name: 1 }).lean(),
      Topic.find({ userId }).select('subjectId status').lean(),
      StudyTask.find({ userId, scheduledDate: todayDate })
        .populate('subjectId', 'name code color semester')
        .populate('topicId', 'title status')
        .sort({ startTime: 1, createdAt: 1 })
        .lean(),
      Exam.find({ userId, examDateTime: { $gte: now } })
        .populate('subjectId', 'name code color semester')
        .sort({ examDateTime: 1 })
        .limit(5)
        .lean(),
    ]);

    // Compute per-subject stats and weighted overall syllabus progress
    const subjectProgressList = subjects.map((subject) => {
      const subTopics = topics.filter(
        (t) => t.subjectId.toString() === subject._id.toString()
      );
      const stats = calculateTopicStats(subTopics);
      return {
        _id: subject._id,
        name: subject.name,
        code: subject.code,
        semester: subject.semester,
        color: subject.color,
        difficulty: subject.difficulty,
        ...stats,
      };
    });

    const overallSyllabus = calculateWeightedOverallProgress(subjectProgressList);

    // Today's study task metrics
    const activeToday = todayTasksRaw.filter((t) => t.status !== 'Cancelled');
    const todayTotalTasks = activeToday.length;
    const todayCompletedTasks = activeToday.filter((t) => t.status === 'Completed').length;
    const todayRemainingTasks = todayTotalTasks - todayCompletedTasks;
    const todayPlannedMinutes = activeToday.reduce(
      (sum, t) => sum + (t.estimatedMinutes || 0),
      0
    );
    const dailyTaskCompletionPercentage =
      todayTotalTasks === 0 ? 0 : Math.round((todayCompletedTasks / todayTotalTasks) * 100);

    const todayTasks = todayTasksRaw.map((t) => ({
      ...t,
      isOverdue: isTaskOverdue(t, todayDate, currentTime),
    }));

    // Enrich upcoming exams with subject syllabus progress
    const upcomingExams = upcomingExamsRaw.map((exam) => {
      const subStat = subjectProgressList.find(
        (s) => s._id.toString() === (exam.subjectId?._id || exam.subjectId).toString()
      );
      return {
        ...exam,
        isPast: false,
        subjectProgress: subStat || calculateTopicStats([]),
      };
    });

    const nearestExam = upcomingExams[0] || null;

    return successResponse(res, 'Dashboard summary retrieved successfully', {
      syllabus: {
        totalSubjects: subjects.length,
        ...overallSyllabus,
      },
      subjects: subjectProgressList,
      tasks: {
        todayDate,
        total: todayTotalTasks,
        completed: todayCompletedTasks,
        remaining: todayRemainingTasks,
        plannedMinutes: todayPlannedMinutes,
        completionPercentage: dailyTaskCompletionPercentage,
        items: todayTasks,
      },
      exams: {
        nearestExam,
        upcoming: upcomingExams,
      },
    });
  } catch (error) {
    next(error);
  }
};
