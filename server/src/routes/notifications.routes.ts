'use strict';
import { Router } from 'express';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { requireAuth } = require('../middlewares/auth');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const db = require('../db/models').default;
import formatResponse from '../utils/formatResponse';
import { TypedResponse } from '../types';

const router = Router();

router.get('/', requireAuth, async (_req, res: TypedResponse) => {
  try {
    const userId = res.locals.user?.id;
    const items = await db.Notification.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
    });
    return res.status(200).json(formatResponse(200, 'OK', items));
  } catch (error) {
    return res.status(500).json(formatResponse(500, 'Failed to load notifications', null, error));
  }
});

router.patch('/:id/read', requireAuth, async (req, res: TypedResponse) => {
  try {
    const userId = res.locals.user?.id;
    const { id } = req.params as { id: string };
    const notif = await db.Notification.findOne({ where: { id, user_id: userId } });
    if (!notif) return res.status(404).json(formatResponse(404, 'Not found'));
    await notif.update({ is_read: true });
    return res.status(200).json(formatResponse(200, 'Updated', notif));
  } catch (error) {
    return res.status(500).json(formatResponse(500, 'Failed to update notification', null, error));
  }
});

export default router;


