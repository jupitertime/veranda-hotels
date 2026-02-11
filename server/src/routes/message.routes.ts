import { Router } from 'express';
import { requireAuth } from '../middlewares/auth';
import { createMessage, getChats, getMessages, getUnreadCount } from '../controllers/message.controller';

const router = Router();

router.post('/', requireAuth, createMessage);
router.get('/chats', requireAuth, getChats);
router.get('/unread-count', requireAuth, getUnreadCount);
router.get('/:userId', requireAuth, getMessages);

export default router;


