import { body } from 'express-validator';
import { TOPIC_STATUSES, TOPIC_PRIORITIES, TOPIC_DIFFICULTIES } from '../models/Topic.js';

export const unitValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Unit title is required')
    .isLength({ min: 1, max: 150 })
    .withMessage('Unit title cannot exceed 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Unit description cannot exceed 500 characters'),
];

export const unitUpdateValidator = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Unit title cannot be empty')
    .isLength({ max: 150 })
    .withMessage('Unit title cannot exceed 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Unit description cannot exceed 500 characters'),
];

export const chapterValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Chapter title is required')
    .isLength({ min: 1, max: 150 })
    .withMessage('Chapter title cannot exceed 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Chapter description cannot exceed 500 characters'),
];

export const chapterUpdateValidator = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Chapter title cannot be empty')
    .isLength({ max: 150 })
    .withMessage('Chapter title cannot exceed 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Chapter description cannot exceed 500 characters'),
];

export const topicValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Topic name is required')
    .isLength({ min: 1, max: 200 })
    .withMessage('Topic name cannot exceed 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('priority')
    .optional()
    .isIn(TOPIC_PRIORITIES)
    .withMessage('Invalid priority'),
  body('difficulty')
    .optional()
    .isIn(TOPIC_DIFFICULTIES)
    .withMessage('Invalid difficulty'),
  body('estimatedMinutes')
    .optional()
    .isInt({ min: 5, max: 600 })
    .withMessage('Estimated duration must be between 5 and 600 minutes'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Notes cannot exceed 5000 characters'),
  body('status')
    .optional()
    .isIn(TOPIC_STATUSES)
    .withMessage('Invalid topic status'),
];

export const topicUpdateValidator = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Topic name cannot be empty')
    .isLength({ max: 200 })
    .withMessage('Topic name cannot exceed 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('priority')
    .optional()
    .isIn(TOPIC_PRIORITIES)
    .withMessage('Invalid priority'),
  body('difficulty')
    .optional()
    .isIn(TOPIC_DIFFICULTIES)
    .withMessage('Invalid difficulty'),
  body('estimatedMinutes')
    .optional()
    .isInt({ min: 5, max: 600 })
    .withMessage('Estimated duration must be between 5 and 600 minutes'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Notes cannot exceed 5000 characters'),
  body('status')
    .optional()
    .isIn(TOPIC_STATUSES)
    .withMessage('Invalid topic status'),
];

export const bulkTopicsValidator = [
  body('text')
    .trim()
    .notEmpty()
    .withMessage('Please enter at least one topic line'),
  body('priority')
    .optional()
    .isIn(TOPIC_PRIORITIES)
    .withMessage('Invalid priority'),
  body('difficulty')
    .optional()
    .isIn(TOPIC_DIFFICULTIES)
    .withMessage('Invalid difficulty'),
  body('estimatedMinutes')
    .optional()
    .isInt({ min: 5, max: 600 })
    .withMessage('Estimated duration must be between 5 and 600 minutes'),
];

export const reorderValidator = [
  body('orderedIds')
    .isArray({ min: 1 })
    .withMessage('orderedIds must be a non-empty array'),
  body('orderedIds.*')
    .isMongoId()
    .withMessage('Each orderedId must be a valid MongoDB ID'),
];
