import { body } from 'express-validator';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/StudyTask.js';

export const createTaskValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ max: 200 })
    .withMessage('Task title cannot exceed 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('subjectId')
    .notEmpty()
    .withMessage('Subject is required')
    .isMongoId()
    .withMessage('Invalid subject identifier'),
  body('topicId')
    .optional({ nullable: true, checkFalsy: true })
    .isMongoId()
    .withMessage('Invalid topic identifier'),
  body('scheduledDate')
    .notEmpty()
    .withMessage('Scheduled date is required')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Scheduled date must be YYYY-MM-DD'),
  body('startTime')
    .optional({ nullable: true })
    .trim()
    .custom((val) => {
      if (!val) return true;
      if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(val)) {
        throw new Error('Start time must be in HH:mm format');
      }
      return true;
    }),
  body('estimatedMinutes')
    .notEmpty()
    .withMessage('Estimated duration is required')
    .isInt({ min: 5, max: 480 })
    .withMessage('Estimated duration must be between 5 and 480 minutes'),
  body('priority')
    .optional()
    .isIn(TASK_PRIORITIES)
    .withMessage('Invalid priority'),
  body('status')
    .optional()
    .isIn(TASK_STATUSES)
    .withMessage('Invalid status'),
];

export const updateTaskValidator = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty')
    .isLength({ max: 200 })
    .withMessage('Task title cannot exceed 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('subjectId')
    .optional()
    .isMongoId()
    .withMessage('Invalid subject identifier'),
  body('topicId')
    .optional({ nullable: true })
    .custom((val) => {
      if (val === null || val === '') return true;
      if (!/^[a-fA-F0-9]{24}$/.test(val)) {
        throw new Error('Invalid topic identifier');
      }
      return true;
    }),
  body('scheduledDate')
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Scheduled date must be YYYY-MM-DD'),
  body('startTime')
    .optional({ nullable: true })
    .trim()
    .custom((val) => {
      if (!val) return true;
      if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(val)) {
        throw new Error('Start time must be in HH:mm format');
      }
      return true;
    }),
  body('estimatedMinutes')
    .optional()
    .isInt({ min: 5, max: 480 })
    .withMessage('Estimated duration must be between 5 and 480 minutes'),
  body('priority')
    .optional()
    .isIn(TASK_PRIORITIES)
    .withMessage('Invalid priority'),
  body('status')
    .optional()
    .isIn(TASK_STATUSES)
    .withMessage('Invalid status'),
  body('markTopicCompleted')
    .optional()
    .isBoolean()
    .withMessage('markTopicCompleted must be a boolean'),
];
