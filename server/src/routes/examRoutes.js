import express from 'express';
import {
  getExams,
  createExam,
  getExamById,
  updateExam,
  deleteExam,
} from '../controllers/examController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { validate } from '../validators/authValidators.js';
import { createExamValidator, updateExamValidator } from '../validators/examValidators.js';

const router = express.Router();

router.use(protect);

router.get('/', getExams);
router.post('/', validate(createExamValidator), createExam);
router.get('/:id', validateObjectId('id'), getExamById);
router.patch('/:id', validateObjectId('id'), validate(updateExamValidator), updateExam);
router.delete('/:id', validateObjectId('id'), deleteExam);

export default router;
