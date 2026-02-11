import { Model } from 'sequelize';
import db from '../db/models';
import { CreateUserData, UpdateUserData, UserAttributes } from '../types';

const User = db.User as typeof Model & {
  findAll: () => Promise<Model[]>;
  findOne: (options: { where: object }) => Promise<Model | null>;
  findByPk: (id: number) => Promise<Model | null>;
  create: (data: object) => Promise<Model>;
  update: (data: object, options: { where: object }) => Promise<Model[]>;
  destroy: (options: { where: object }) => Promise<number>;
};

export default class UserService {

  static async getUserById(id: string) {
    const user = await User.findByPk(id);
    return user;
  }

  static async updateAvatar(id: string, avatarPath: string): Promise<UserAttributes | null> {
    try {
      const user = await User.findByPk(id);
      if (!user) {
        return null;
      }

      const userInstance = user as Model & { avatar: string };
      userInstance.avatar = avatarPath;
      await userInstance.save();
      
      const updatedUser = userInstance.get() as UserAttributes;
      // Создаём копию без пароля
      const { password: _password, ...userWithoutPassword } = updatedUser;
      return userWithoutPassword as UserAttributes;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Unknown error');
    }
  }
  static async getAllUsers() {
    const users = await User.findAll();
    return users;
  }

  static async getUserByEmail(email: string): Promise<Model | null> {
    const user = await User.findOne({ where: { email } });
    return user;
  }

  static async createUser(data: CreateUserData) {
    const user = await User.create(data);
    return user;
  }

  static async deleteUserById(id: string) {
    const deleteUser = await User.destroy({ where: { id } });
    return;
  }

  static async updateUserById(data: UpdateUserData, id: string): Promise<UserAttributes> {
    const getUserById = await User.findByPk(id);

    if (!getUserById) {
      throw new Error('Пользователь не найден');
    }

    // Обновляем пользователя
    await User.update(data, { where: { id } });

    // Получаем ОБНОВЛЕННОГО пользователя
    const updatedUser = await User.findByPk(id);

    if (!updatedUser) {
      throw new Error('Не удалось получить обновленного пользователя');
    }

    // Возвращаем plain объект без пароля
    const userPlain = updatedUser.get({ plain: true }) as UserAttributes;
    return userPlain;
  }
}
