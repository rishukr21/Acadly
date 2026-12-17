import express from 'express';
import {
  updateChapter,
  deleteChapter,
  createTopic,
  bulkCreateTopics,
  reorderTopics,
} from '../controllers/syllabusController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { validate } from '../validators/authValidators.js';
import {
  chapterUpdateValidator,
  topicValidator,
  bulkTopicsValidator,
  reorderValidator,
} from '../validators/syllabusValidators.js';

const router = express.Router();

router.use(protect);

router.patch('/:id', validateObjectId('id'), validate(chapterUpdateValidator), updateChapter);
router.delete('/:id', validateObjectId('id'), deleteChapter);
router.post('/:chapterId/topics', validateObjectId('chapterId'), validate(topicValidator), createTopic);
router.post('/:chapterId/topics/bulk', validateObjectId('chapterId'), validate(bulkTopicsValidator), bulkCreateTopics);
router.patch('/:chapterId/topics/reorder', validateObjectId('chapterId'), validate(reorderValidator), reorderTopics);

export default router;
