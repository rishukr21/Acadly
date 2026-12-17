import StudyTask from '../models/StudyTask.js';
import Subject from '../models/Subject.js';
import Topic from '../models/Topic.js';
import { successResponse, errorResponse } from '../utils/responseHandler.js';

const getTodayParts = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return {
    todayDate: `${yyyy}-${mm}-${dd}`,
    currentTime: `${hh}:${min}`,
  };
};

export const isTaskOverdue = (task, todayDate, currentTime) => {
  if (task.status === 'Completed' || task.status === 'Cancelled') {
    return false;
  }
  if (task.scheduledDate < todayDate) return true;
  if (task.scheduledDate === todayDate && task.startTime && currentTime) {
    return task.startTime < currentTime;
  }
  return false;
};

const attachTaskMetadata = (tasks, todayDate, currentTime) => {
  return tasks.map((task) => ({
    ...task,
    isOverdue: isTaskOverdue(task, todayDate, currentTime),
  }));
};

/**
 * @route   GET /api/tasks
 * @desc    Fetch study tasks with filtering by subject, priority, status, date, or range
 * @access  Protected
 */
export const getTasks = async (req, res, next) => {
  try {
    const { subjectId, priority, status, date, startDate, endDate, clientDate, clientTime } =
      req.query;

    const defaults = getTodayParts();
    const todayDate = /^\d{4}-\d{2}-\d{2}$/.test(clientDate || '')
      ? clientDate
      : defaults.todayDate;
    const currentTime = /^([01]\d|2[0-3]):([0-5]\d)$/.test(clientTime || '')
      ? clientTime
      : defaults.currentTime;

    const query = { userId: req.user._id };

    if (subjectId && subjectId !== 'all') query.subjectId = subjectId;
    if (priority && priority !== 'all') query.priority = priority;
    if (status && status !== 'all' && status !== 'Overdue') query.status = status;

    if (date) {
      query.scheduledDate = date;
    } else if (startDate && endDate) {
      query.scheduledDate = { $gte: startDate, $lte: endDate };
    }

    const tasks = await StudyTask.find(query)
      .populate('subjectId', 'name code color semester')
      .populate('topicId', 'title status priority')
      .sort({ scheduledDate: 1, startTime: 1, createdAt: -1 })
      .lean();

    let enriched = attachTaskMetadata(tasks, todayDate, currentTime);

    if (status === 'Overdue') {
      enriched = enriched.filter((t) => t.isOverdue);
    }

    return successResponse(res, 'Study tasks retrieved successfully', {
      tasks: enriched,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/tasks
 * @desc    Create a new study task
 * @access  Protected
 */
export const createTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      subjectId,
      topicId,
      scheduledDate,
      startTime,
      estimatedMinutes,
      priority,
      status,
    } = req.body;

    // Verify subject ownership
    const subject = await Subject.findOne({ _id: subjectId, userId: req.user._id });
    if (!subject) {
      return errorResponse(res, 'Selected subject was not found.', 404);
    }

    // Verify topic ownership and association if provided
    let validatedTopicId = null;
    if (topicId) {
      const topic = await Topic.findOne({
        _id: topicId,
        userId: req.user._id,
        subjectId: subject._id,
      });
      if (!topic) {
        return errorResponse(
          res,
          'Selected topic does not exist or does not belong to the chosen subject.',
          400
        );
      }
      validatedTopicId = topic._id;
    }

    const taskStatus = status || 'Pending';

    const task = await StudyTask.create({
      userId: req.user._id,
      title: title.trim(),
      description: description?.trim() || '',
      subjectId: subject._id,
      topicId: validatedTopicId,
      scheduledDate,
      startTime: startTime?.trim() || '',
      estimatedMinutes: Number(estimatedMinutes) || 45,
      priority: priority || 'Medium',
      status: taskStatus,
      completedAt: taskStatus === 'Completed' ? new Date() : null,
    });

    const populated = await StudyTask.findById(task._id)
      .populate('subjectId', 'name code color semester')
      .populate('topicId', 'title status priority')
      .lean();

    const { todayDate, currentTime } = getTodayParts();
    const [enriched] = attachTaskMetadata([populated], todayDate, currentTime);

    return successResponse(res, 'Study task created successfully', { task: enriched }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/tasks/:id
 * @desc    Get single study task
 * @access  Protected
 */
export const getTaskById = async (req, res, next) => {
  try {
    const task = await StudyTask.findOne({ _id: req.params.id, userId: req.user._id })
      .populate('subjectId', 'name code color semester')
      .populate('topicId', 'title status priority')
      .lean();

    if (!task) {
      return errorResponse(res, 'Study task not found.', 404);
    }

    const { todayDate, currentTime } = getTodayParts();
    const [enriched] = attachTaskMetadata([task], todayDate, currentTime);

    return successResponse(res, 'Study task retrieved', { task: enriched });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/tasks/:id
 * @desc    Update, reschedule, or mark task complete (without auto-completing topic unless explicitly requested)
 * @access  Protected
 */
export const updateTask = async (req, res, next) => {
  try {
    const task = await StudyTask.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) {
      return errorResponse(res, 'Study task not found.', 404);
    }

    const {
      title,
      description,
      subjectId,
      topicId,
      scheduledDate,
      startTime,
      estimatedMinutes,
      priority,
      status,
      markTopicCompleted,
    } = req.body;

    let targetSubjectId = task.subjectId;
    if (subjectId !== undefined) {
      const subject = await Subject.findOne({ _id: subjectId, userId: req.user._id });
      if (!subject) {
        return errorResponse(res, 'Selected subject was not found.', 404);
      }
      targetSubjectId = subject._id;
      task.subjectId = subject._id;
    }

    if (topicId !== undefined) {
      if (!topicId) {
        task.topicId = null;
      } else {
        const topic = await Topic.findOne({
          _id: topicId,
          userId: req.user._id,
          subjectId: targetSubjectId,
        });
        if (!topic) {
          return errorResponse(
            res,
            'Selected topic does not belong to the chosen subject.',
            400
          );
        }
        task.topicId = topic._id;
      }
    } else if (subjectId !== undefined && task.topicId) {
      // Ensure existing topicId still belongs to new subjectId
      const stillValid = await Topic.findOne({
        _id: task.topicId,
        userId: req.user._id,
        subjectId: targetSubjectId,
      });
      if (!stillValid) {
        task.topicId = null;
      }
    }

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (scheduledDate !== undefined) task.scheduledDate = scheduledDate;
    if (startTime !== undefined) task.startTime = startTime ? startTime.trim() : '';
    if (estimatedMinutes !== undefined) task.estimatedMinutes = Number(estimatedMinutes);
    if (priority !== undefined) task.priority = priority;

    if (status !== undefined) {
      task.status = status;
      task.completedAt = status === 'Completed' ? task.completedAt || new Date() : null;
    }

    await task.save();

    // Only mark linked syllabus topic complete if explicitly requested by the user
    if (markTopicCompleted === true && task.status === 'Completed' && task.topicId) {
      await Topic.findOneAndUpdate(
        { _id: task.topicId, userId: req.user._id },
        { $set: { status: 'Completed', completedAt: new Date() } }
      );
    }

    const populated = await StudyTask.findById(task._id)
      .populate('subjectId', 'name code color semester')
      .populate('topicId', 'title status priority')
      .lean();

    const { todayDate, currentTime } = getTodayParts();
    const [enriched] = attachTaskMetadata([populated], todayDate, currentTime);

    return successResponse(res, 'Study task updated successfully', { task: enriched });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Delete a study task
 * @access  Protected
 */
export const deleteTask = async (req, res, next) => {
  try {
    const task = await StudyTask.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!task) {
      return errorResponse(res, 'Study task not found.', 404);
    }

    return successResponse(res, 'Study task deleted successfully', { deletedId: task._id });
  } catch (error) {
    next(error);
  }
};
