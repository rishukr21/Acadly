import { body } from 'express-validator';
import { EXAM_TYPES } from '../models/Exam.js';

export const createExamValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Exam title is required')
    .isLength({ max: 150 })
    .withMessage('Exam title cannot exceed 150 characters'),
  body('subjectId')
    .notEmpty()
    .withMessage('Subject is required')
    .isMongoId()
    .withMessage('Invalid subject identifier'),
  body('examType')
    .optional()
    .isIn(EXAM_TYPES)
    .withMessage('Invalid exam type'),
  body('examDate')
    .notEmpty()
    .withMessage('Exam date is required')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Exam date must be YYYY-MM-DD'),
  body('startTime')
    .notEmpty()
    .withMessage('Start time is required')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Start time must be HH:mm'),
  body('examDateTime')
    .optional()
    .isISO8601()
    .withMessage('Invalid examDateTime ISO timestamp'),
  body('durationMinutes')
    .notEmpty()
    .withMessage('Duration is required')
    .isInt({ min: 15, max: 480 })
    .withMessage('Duration must be between 15 and 480 minutes'),
  body('maxMarks')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1, max: 1000 })
    .withMessage('Maximum marks must be between 1 and 1000'),
  body('venue')
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage('Venue cannot exceed 150 characters'),
  body('instructions')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Instructions cannot exceed 1000 characters'),
];

export const updateExamValidator = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Exam title cannot be empty')
    .isLength({ max: 150 })
    .withMessage('Exam title cannot exceed 150 characters'),
  body('subjectId')
    .optional()
    .isMongoId()
    .withMessage('Invalid subject identifier'),
  body('examType')
    .optional()
    .isIn(EXAM_TYPES)
    .withMessage('Invalid exam type'),
  body('examDate')
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Exam date must be YYYY-MM-DD'),
  body('startTime')
    .optional()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Start time must be HH:mm'),
  body('examDateTime')
    .optional()
    .isISO8601()
    .withMessage('Invalid examDateTime ISO timestamp'),
  body('durationMinutes')
    .optional()
    .isInt({ min: 15, max: 480 })
    .withMessage('Duration must be between 15 and 480 minutes'),
  body('maxMarks')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1, max: 1000 })
    .withMessage('Maximum marks must be between 1 and 1000'),
  body('venue')
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage('Venue cannot exceed 150 characters'),
  body('instructions')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Instructions cannot exceed 1000 characters'),
];
