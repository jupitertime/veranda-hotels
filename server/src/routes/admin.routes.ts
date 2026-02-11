import { Router } from 'express';
import { verifyAccessToken } from '../middlewares/verifyTokens';
import { requireAdmin } from '../middlewares/requireAdmin';
import propertyController from '../controllers/properties.controller';
import AdminUserController from '../controllers/AdminUser.controller';

const adminRouter = Router();
// ===== ОСНОВНЫЕ РОУТЫ =====
// Подтверждение объявления - с диагностикой
adminRouter.patch('/properties/:id/approve', 
  verifyAccessToken,
  requireAdmin,
  propertyController.approveProperty
);
adminRouter.get('/users', (req, res, next) =>
  AdminUserController.getAllUsers(req, res),
);
adminRouter.delete('/users/:id', (req, res, next) =>
  AdminUserController.deleteUser(req, res),
);

export default adminRouter;