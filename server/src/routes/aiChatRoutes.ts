import { Router } from 'express';
import aiChatController from '../controllers/aiChatController';

const router = Router();

// POST /api/ai-chat - отправка сообщения в AI чат
router.post('/', aiChatController.chat);

// GET /api/ai-chat/stats - получение общей статистики
router.get('/stats', aiChatController.getStats);

export default router;
