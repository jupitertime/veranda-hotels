import db from '../db/models';
import { TypedResponse } from '../types';
import formatResponse from '../utils/formatResponse';
import { Request } from 'express';

const User = db.User;

export default class AdminUserController {
  // GET /api/admin/users
  static async getAllUsers(req: Request, res: TypedResponse): Promise<void> {
    try {
      const users = await User.findAll();
      res.status(200).json(formatResponse(200, 'Пользователи успешно получены', users));
    } catch (error) {
      res.status(500).json(formatResponse(500, 'Внутренняя ошибка сервера', null, error));
    }
  }

  // DELETE /api/admin/users/:id
  static async deleteUser(req: Request, res: TypedResponse): Promise<void> {
    try {
      const { id } = req.params;
      if (!id) {
        res.status(400).json(formatResponse(400, 'ID пользователя обязателен'));
        return;
      }

      const deletedCount = await User.destroy({ where: { id } });

      if (!deletedCount) {
        res.status(404).json(formatResponse(404, 'Пользователь не найден'));
        return;
      }

      res.status(200).json(formatResponse(200, 'Пользователь удалён'));
    } catch (error) {
      res.status(500).json(formatResponse(500, 'Внутренняя ошибка сервера', null, error));
    }
  }
}
