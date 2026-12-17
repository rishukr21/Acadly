import express from 'express';
import {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { validate } from '../validators/authValidators.js';
import { createTaskValidator, updateTaskValidator } from '../validators/taskValidators.js';

const router = express.Router();

router.use(protect);

router.get('/', getTasks);
router.post('/', validate(createTaskValidator), createTask);
router.get('/:id', validateObjectId('id'), getTaskById);
router.patch('/:id', validateObjectId('id'), validate(updateTaskValidator), updateTask);
router.delete('/:id', validateObjectId('id'), deleteTask);

export default router;
