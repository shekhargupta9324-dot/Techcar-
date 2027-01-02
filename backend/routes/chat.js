import express from 'express';
import { sendMessage, getThread } from '../controllers/chat.controller.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, sendMessage);
router.get('/:threadId', protect, getThread);

export default router;
