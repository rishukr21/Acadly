import express from 'express';
import { updateTopic, deleteTopic } from '../controllers/syllabusController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { validate } from '../validators/authValidators.js';
import { topicUpdateValidator } from '../validators/syllabusValidators.js';

const router = express.Router();

router.use(protect);

router.patch('/:id', validateObjectId('id'), validate(topicUpdateValidator), updateTopic);
router.delete('/:id', validateObjectId('id'), deleteTopic);

export default router;
