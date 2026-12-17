import Subject from '../models/Subject.js';
import Unit from '../models/Unit.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';
import StudyTask from '../models/StudyTask.js';
import { successResponse, errorResponse } from '../utils/responseHandler.js';

// ==================== UNITS ====================

export const createUnit = async (req, res, next) => {
  try {
    const subject = await Subject.findOne({
      _id: req.params.subjectId,
      userId: req.user._id,
    });

    if (!subject) {
      return errorResponse(res, 'Subject not found.', 404);
    }

    const lastUnit = await Unit.findOne({ subjectId: subject._id })
      .sort({ order: -1 })
      .select('order');

    const unit = await Unit.create({
      userId: req.user._id,
      subjectId: subject._id,
      title: req.body.title.trim(),
      description: req.body.description?.trim() || '',
      order: lastUnit ? lastUnit.order + 1 : 0,
    });

    return successResponse(res, 'Unit created successfully', { unit }, 201);
  } catch (error) {
    next(error);
  }
};

export const updateUnit = async (req, res, next) => {
  try {
    const unit = await Unit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!unit) {
      return errorResponse(res, 'Unit not found.', 404);
    }

    if (req.body.title !== undefined) unit.title = req.body.title.trim();
    if (req.body.description !== undefined) unit.description = req.body.description.trim();

    await unit.save();
    return successResponse(res, 'Unit updated successfully', { unit });
  } catch (error) {
    next(error);
  }
};

export const deleteUnit = async (req, res, next) => {
  try {
    const unit = await Unit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!unit) {
      return errorResponse(res, 'Unit not found.', 404);
    }

    const topicsToDelete = await Topic.find({ unitId: unit._id, userId: req.user._id }).select('_id');
    const topicIds = topicsToDelete.map((t) => t._id);

    if (topicIds.length > 0) {
      await StudyTask.updateMany(
        { userId: req.user._id, topicId: { $in: topicIds } },
        { $set: { topicId: null } }
      );
    }

    const [deletedChapters, deletedTopics] = await Promise.all([
      Chapter.deleteMany({ unitId: unit._id, userId: req.user._id }),
      Topic.deleteMany({ unitId: unit._id, userId: req.user._id }),
    ]);

    await unit.deleteOne();

    return successResponse(res, 'Unit and nested syllabus items deleted', {
      deleted: {
        unitId: unit._id,
        chapters: deletedChapters.deletedCount,
        topics: deletedTopics.deletedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const reorderUnits = async (req, res, next) => {
  try {
    const subject = await Subject.findOne({
      _id: req.params.subjectId,
      userId: req.user._id,
    });
    if (!subject) {
      return errorResponse(res, 'Subject not found.', 404);
    }

    const { orderedIds } = req.body;
    const bulkOps = orderedIds.map((id, idx) => ({
      updateOne: {
        filter: { _id: id, subjectId: subject._id, userId: req.user._id },
        update: { $set: { order: idx } },
      },
    }));

    await Unit.bulkWrite(bulkOps);
    return successResponse(res, 'Units reordered successfully');
  } catch (error) {
    next(error);
  }
};

// ==================== CHAPTERS ====================

export const createChapter = async (req, res, next) => {
  try {
    const unit = await Unit.findOne({ _id: req.params.unitId, userId: req.user._id });
    if (!unit) {
      return errorResponse(res, 'Unit not found.', 404);
    }

    const lastChapter = await Chapter.findOne({ unitId: unit._id })
      .sort({ order: -1 })
      .select('order');

    const chapter = await Chapter.create({
      userId: req.user._id,
      subjectId: unit.subjectId,
      unitId: unit._id,
      title: req.body.title.trim(),
      description: req.body.description?.trim() || '',
      order: lastChapter ? lastChapter.order + 1 : 0,
    });

    return successResponse(res, 'Chapter created successfully', { chapter }, 201);
  } catch (error) {
    next(error);
  }
};

export const updateChapter = async (req, res, next) => {
  try {
    const chapter = await Chapter.findOne({ _id: req.params.id, userId: req.user._id });
    if (!chapter) {
      return errorResponse(res, 'Chapter not found.', 404);
    }

    if (req.body.title !== undefined) chapter.title = req.body.title.trim();
    if (req.body.description !== undefined) chapter.description = req.body.description.trim();

    await chapter.save();
    return successResponse(res, 'Chapter updated successfully', { chapter });
  } catch (error) {
    next(error);
  }
};

export const deleteChapter = async (req, res, next) => {
  try {
    const chapter = await Chapter.findOne({ _id: req.params.id, userId: req.user._id });
    if (!chapter) {
      return errorResponse(res, 'Chapter not found.', 404);
    }

    const topicsToDelete = await Topic.find({ chapterId: chapter._id, userId: req.user._id }).select('_id');
    const topicIds = topicsToDelete.map((t) => t._id);

    if (topicIds.length > 0) {
      await StudyTask.updateMany(
        { userId: req.user._id, topicId: { $in: topicIds } },
        { $set: { topicId: null } }
      );
    }

    const deletedTopics = await Topic.deleteMany({ chapterId: chapter._id, userId: req.user._id });
    await chapter.deleteOne();

    return successResponse(res, 'Chapter and nested topics deleted', {
      deleted: {
        chapterId: chapter._id,
        topics: deletedTopics.deletedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const reorderChapters = async (req, res, next) => {
  try {
    const unit = await Unit.findOne({ _id: req.params.unitId, userId: req.user._id });
    if (!unit) {
      return errorResponse(res, 'Unit not found.', 404);
    }

    const { orderedIds } = req.body;
    const bulkOps = orderedIds.map((id, idx) => ({
      updateOne: {
        filter: { _id: id, unitId: unit._id, userId: req.user._id },
        update: { $set: { order: idx } },
      },
    }));

    await Chapter.bulkWrite(bulkOps);
    return successResponse(res, 'Chapters reordered successfully');
  } catch (error) {
    next(error);
  }
};

// ==================== TOPICS ====================

export const createTopic = async (req, res, next) => {
  try {
    const chapter = await Chapter.findOne({ _id: req.params.chapterId, userId: req.user._id });
    if (!chapter) {
      return errorResponse(res, 'Chapter not found.', 404);
    }

    const lastTopic = await Topic.findOne({ chapterId: chapter._id })
      .sort({ order: -1 })
      .select('order');

    const status = req.body.status || 'Not Started';
    const isCompletedState = status === 'Completed' || status === 'Needs Revision';

    const topic = await Topic.create({
      userId: req.user._id,
      subjectId: chapter.subjectId,
      unitId: chapter.unitId,
      chapterId: chapter._id,
      title: req.body.title.trim(),
      description: req.body.description?.trim() || '',
      priority: req.body.priority || 'Medium',
      difficulty: req.body.difficulty || 'Medium',
      estimatedMinutes: req.body.estimatedMinutes ? Number(req.body.estimatedMinutes) : 45,
      notes: req.body.notes?.trim() || '',
      status,
      completedAt: isCompletedState ? new Date() : null,
      order: lastTopic ? lastTopic.order + 1 : 0,
    });

    return successResponse(res, 'Topic added successfully', { topic }, 201);
  } catch (error) {
    next(error);
  }
};

export const bulkCreateTopics = async (req, res, next) => {
  try {
    const chapter = await Chapter.findOne({ _id: req.params.chapterId, userId: req.user._id });
    if (!chapter) {
      return errorResponse(res, 'Chapter not found.', 404);
    }

    const { text, priority = 'Medium', difficulty = 'Medium', estimatedMinutes = 45 } = req.body;

    const lines = text
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
      .filter((l) => l.length > 0)
      .slice(0, 100);

    if (lines.length === 0) {
      return errorResponse(res, 'No valid topic names found in input.', 400);
    }

    const lastTopic = await Topic.findOne({ chapterId: chapter._id })
      .sort({ order: -1 })
      .select('order');
    let nextOrder = lastTopic ? lastTopic.order + 1 : 0;

    const docs = lines.map((title) => ({
      userId: req.user._id,
      subjectId: chapter.subjectId,
      unitId: chapter.unitId,
      chapterId: chapter._id,
      title: title.slice(0, 200),
      priority,
      difficulty,
      estimatedMinutes: Number(estimatedMinutes) || 45,
      status: 'Not Started',
      order: nextOrder++,
    }));

    const topics = await Topic.insertMany(docs);

    return successResponse(
      res,
      `${topics.length} topic(s) added successfully`,
      { topics, count: topics.length },
      201
    );
  } catch (error) {
    next(error);
  }
};

export const updateTopic = async (req, res, next) => {
  try {
    const topic = await Topic.findOne({ _id: req.params.id, userId: req.user._id });
    if (!topic) {
      return errorResponse(res, 'Topic not found.', 404);
    }

    const { title, description, priority, difficulty, estimatedMinutes, notes, status } = req.body;

    if (title !== undefined) topic.title = title.trim();
    if (description !== undefined) topic.description = description.trim();
    if (priority !== undefined) topic.priority = priority;
    if (difficulty !== undefined) topic.difficulty = difficulty;
    if (estimatedMinutes !== undefined) topic.estimatedMinutes = Number(estimatedMinutes);
    if (notes !== undefined) topic.notes = notes.trim();

    if (status !== undefined) {
      topic.status = status;
      if (status === 'Completed') {
        topic.completedAt = topic.completedAt || new Date();
      } else if (status === 'Needs Revision') {
        topic.completedAt = topic.completedAt || new Date();
      } else {
        topic.completedAt = null;
      }
    }

    await topic.save();
    return successResponse(res, 'Topic updated successfully', { topic });
  } catch (error) {
    next(error);
  }
};

export const deleteTopic = async (req, res, next) => {
  try {
    const topic = await Topic.findOne({ _id: req.params.id, userId: req.user._id });
    if (!topic) {
      return errorResponse(res, 'Topic not found.', 404);
    }

    await StudyTask.updateMany(
      { userId: req.user._id, topicId: topic._id },
      { $set: { topicId: null } }
    );

    await topic.deleteOne();
    return successResponse(res, 'Topic deleted successfully', { deletedId: topic._id });
  } catch (error) {
    next(error);
  }
};

export const reorderTopics = async (req, res, next) => {
  try {
    const chapter = await Chapter.findOne({ _id: req.params.chapterId, userId: req.user._id });
    if (!chapter) {
      return errorResponse(res, 'Chapter not found.', 404);
    }

    const { orderedIds } = req.body;
    const bulkOps = orderedIds.map((id, idx) => ({
      updateOne: {
        filter: { _id: id, chapterId: chapter._id, userId: req.user._id },
        update: { $set: { order: idx } },
      },
    }));

    await Topic.bulkWrite(bulkOps);
    return successResponse(res, 'Topics reordered successfully');
  } catch (error) {
    next(error);
  }
};
