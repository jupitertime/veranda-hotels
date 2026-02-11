import cookieConfig from '../config/cookieConfig';
import db from '../db/models';
import UserService from '../services/User.service';
import {
  RequestWithFile,
  SignInData,
  SignUpData,
  TypedResponse,
  UpdateUserData,
  UserAttributes,
  ValidationResult,
} from '../types';
import formatResponse from '../utils/formatResponse';
import generateTokens from '../utils/generateTokens';
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import fs from 'fs';
import path from 'path';

const User = db.User as {
  validateSignUpData: (data: SignUpData) => ValidationResult;
  validateSignInData: (data: SignInData) => ValidationResult;
  validateEmail: (email: string) => boolean;
};

export default class UserController {
  

  static async uploadAvatar(req: RequestWithFile, res: TypedResponse): Promise<void> {
    try {
      const { id } = res.locals.user;

      if (!req.file) {
        res.status(400).json(formatResponse(
          400,
          'No file uploaded',
          null,
          'File is required'
        ));
        return;
      }

      // Получаем текущего пользователя для удаления старого аватара
      const currentUser = await UserService.getUserById(id);

      // Удаляем старый аватар если он существует
      if (currentUser) {
        const userData = (currentUser as { get: () => UserAttributes }).get();
        if (userData.avatar) {
          const oldAvatarPath = path.join(__dirname, '..', userData.avatar);
          if (fs.existsSync(oldAvatarPath)) {
            fs.unlinkSync(oldAvatarPath);
          }
        }
      }

      // Сохраняем относительный путь к файлу
      const avatarPath = `/uploads/${req.file.filename}`;
      const updatedUser = await UserService.updateAvatar(id, avatarPath);

      if (!updatedUser) {
        res.status(404).json(formatResponse(404, 'User not found'));
        return;
      }

      // Генерируем новые токены с обновлённым аватаром
      const { accessToken, refreshToken } = generateTokens({ user: updatedUser });

      res
        .status(200)
        .cookie('refreshToken', refreshToken, cookieConfig)
        .json(formatResponse(200, 'Avatar uploaded successfully', {
          user: updatedUser,
          accessToken,
        }));
    } catch (error) {
      // При ошибке удаляем загруженный файл
      if (req.file) {
        const filePath = path.join(__dirname, '..', 'uploads', req.file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json(formatResponse(500, 'Internal server error', null, errorMessage));
    }
  }
  static async refreshTokens(req: Request, res: TypedResponse): Promise<void> {
    try {
      const { user } = res.locals;

      if (!user) {
        res
          .status(401)
          .json(
            formatResponse(
              401,
              'Пользователь не найден в сессии',
              null,
              'USER_NOT_FOUND_IN_LOCALS',
            ),
          );
        return;
      }

      const { accessToken, refreshToken } = generateTokens({ user });

      res
        .status(200)
        .cookie('refreshToken', refreshToken, cookieConfig)
        .json(
          formatResponse(
            200,
            'Токены обновлены, успешно продлили пользовательскую сессию',
            { user, accessToken },
            null,
          ),
        );
    } catch (error) {
      console.log('====UserController.refreshTokens====', error);
      res.status(500).json(formatResponse(500, 'Внутренняя ошибка сервера', null, error));
    }
  }

  static async signUp(req: Request, res: Response): Promise<void> {
    const body = req.body as unknown;
    const signUpData = body as SignUpData;
    const { username, email, password, phone, role } = signUpData;
    const { isValid, error } = User.validateSignUpData(signUpData);
    if (!isValid) {
      res
        .status(400)
        .json(
          formatResponse(
            400,
            'Некорректные данные при регистрации пользователя',
            null,
            error,
          ),
        );
      return;
    }
    const emailLowerCase = email.toLowerCase();

    try {
      if (!username || !emailLowerCase || !password || !phone) {
        res
          .status(400)
          .json(formatResponse(400, 'Некорректные данные при регистрации пользователя'));
        return;
      }

      const user = await UserService.getUserByEmail(emailLowerCase);

      if (user) {
        res
          .status(400)
          .json(formatResponse(400, 'Пользователь с таким email уже существует'));
        return;
      }

      const hashPassword = await bcrypt.hash(password, 10);

      const newUser = await UserService.createUser({
        username,
        email: emailLowerCase,
        password: hashPassword,
        phone,
        role
      });

      const newUserWithOutMeta = await newUser.get({ plain: true });

      const { accessToken, refreshToken } = generateTokens({ user: newUserWithOutMeta });

      res
        .status(201)
        .cookie('refreshToken', refreshToken, cookieConfig)
        .json(
          formatResponse(
            201,
            'Пользователь успешно зарегистрирован',
            { user: newUserWithOutMeta, accessToken },
            null,
          ),
        );
    } catch (error) {
      console.log('====UserController.signUp====', error);
      res.status(500).json(formatResponse(500, 'Внутренняя ошибка сервера', null, error));
    }
  }

  static async signIn(req: Request, res: Response): Promise<void> {
    const body = req.body as unknown;
    const signInData = body as SignInData;
    const { email, password } = signInData;
    const { isValid, error } = User.validateSignInData(signInData);

    if (!isValid) {
      res.status(400).json(formatResponse(400, 'Ошибка валидации', null, error));
      return;
    }

    const checkUser = await UserService.getUserByEmail(email);

    if (!checkUser) {
      res
        .status(400)
        .json(formatResponse(400, 'Пользователь с таким email не зарегистрирован'));
      return;
    }

    const userWithOutMeta = (await checkUser.get({ plain: true })) as UserAttributes;

    const isValidPassword = await bcrypt.compare(password, userWithOutMeta.password);

    if (!isValidPassword) {
      res.status(400).json(formatResponse(400, 'Неверный пароль'));
      return;
    }

    const { accessToken, refreshToken } = generateTokens({ user: userWithOutMeta });

    res
      .status(200)
      .cookie('refreshToken', refreshToken, cookieConfig)
      .json(
        formatResponse(
          200,
          'Пользователь успешно авторизован',
          { user: userWithOutMeta, accessToken },
          null,
        ),
      );
  }

  static async signOut(req: Request, res: Response): Promise<void> {
    try {
      res
        .status(200)
        .clearCookie('refreshToken')
        .json(formatResponse(200, 'Пользователь успешно вышел из системы'));
    } catch (error) {
      console.log('====UserController.signOut====', error);
      res.status(500).json(formatResponse(500, 'Внутренняя ошибка сервера', null, error));
    }
  }

  static async updateUserById(req: Request, res: Response): Promise<void> {
    console.log('🚀 RAW req.url:', req.url);
    console.log('🚀 RAW req.params:', req.params);
    console.log('🚀 RAW req.body:', req.body);
    console.log('🚀 Headers:', req.headers['content-type']);
    try {
      const { id } = req.body;
      // const userId = Number(id);
      const body = req.body as unknown;
      const updateUserData = body as UpdateUserData;
      const { username, email, phone } = updateUserData;

      if (!username && !email && !phone) {
        res
          .status(400)
          .json(formatResponse(400, 'Некорректные данные при обновлении профиля'));
        return;
      }

      if (email && !User.validateEmail(email)) {
        res
          .status(400)
          .json(formatResponse(400, 'Некорректный email для обновления профиля'));
        return;
      }


      const updateProfile = await UserService.updateUserById(updateUserData, id);

      const { accessToken, refreshToken } = generateTokens({ user: updateProfile });

      res
        .status(200)
        .cookie('refreshToken', refreshToken, cookieConfig)
        .json(
          formatResponse(200, 'Профиль успешно обновлен', {
            user: updateProfile,
            accessToken,
          }),
        );
    } catch (error) {
      console.log('====UserController.updateUserById====', error);
      res
        .status(500)
        .json(formatResponse(500, 'Ошибка при обновлении профиля', null, error));
    }
  }

  static async deleteUserById(req: Request, res: Response): Promise<void> {
    try {
      // const { id } = req.body;
      const { id: userId } = res.locals.user;
      const deleteUser = await UserService.deleteUserById(userId);

      res
        .status(200)
        .clearCookie('refreshToken')
        .json(formatResponse(200, 'Пользователь успешно удален'));
    } catch (error) {
      console.log('====UserController.deleteUserById====', error);
      res.status(500).json(formatResponse(500, 'Внутренняя ошибка сервера', null, error));
    }
  }
}
