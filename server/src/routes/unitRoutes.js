import express from 'express';
import {
  updateUnit,
  deleteUnit,
  createChapter,
  reorderChapters,
} from '../controllers/syllabusController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { validate } from '../validators/authValidators.js';
import {
  unitUpdateValidator,
  chapterValidator,
  reorderValidator,
} from '../validators/syllabusValidators.js';

const router = express.Router();

router.use(protect);

router.patch('/:id', validateObjectId('id'), validate(unitUpdateValidator), updateUnit);
router.delete('/:id', validateObjectId('id'), deleteUnit);
router.post('/:unitId/chapters', validateObjectId('unitId'), validate(chapterValidator), createChapter);
router.patch('/:unitId/chapters/reorder', validateObjectId('unitId'), validate(reorderValidator), reorderChapters);

export default router;
