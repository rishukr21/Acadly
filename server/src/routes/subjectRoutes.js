import express from 'express';
import {
  getSubjects,
  createSubject,
  getSubjectById,
  updateSubject,
  deleteSubject,
} from '../controllers/subjectController.js';
import { createUnit, reorderUnits } from '../controllers/syllabusController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { validate } from '../validators/authValidators.js';
import { createSubjectValidator, updateSubjectValidator } from '../validators/subjectValidators.js';
import { unitValidator, reorderValidator } from '../validators/syllabusValidators.js';

const router = express.Router();

router.use(protect);

router.get('/', getSubjects);
router.post('/', validate(createSubjectValidator), createSubject);
router.get('/:id', validateObjectId('id'), getSubjectById);
router.patch('/:id', validateObjectId('id'), validate(updateSubjectValidator), updateSubject);
router.delete('/:id', validateObjectId('id'), deleteSubject);
router.post('/:subjectId/units', validateObjectId('subjectId'), validate(unitValidator), createUnit);
router.patch('/:subjectId/units/reorder', validateObjectId('subjectId'), validate(reorderValidator), reorderUnits);

export default router;
