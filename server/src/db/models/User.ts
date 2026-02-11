'use strict';
import { DataTypes, Sequelize, Model } from 'sequelize';
import {
  DbModels,
  SignInData,
  SignUpData,
  UserAttributes,
  UserCreationAttributes,
  ValidationResult,
} from '../../types/index';
import bcrypt from 'bcrypt';

class User
  extends Model<UserAttributes, UserCreationAttributes>
  implements UserAttributes
{
  declare id: string;
  declare username: string;
  declare email: string;
  declare password: string;
  declare avatar: string;
  declare phone: string;
  declare role: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static validateEmail(email: string) {
    const emailPattern = /^[A-z0-9!-_%.]+@[A-z0-9.-]+\.[A-z]{2,}$/;
    return emailPattern.test(email);
  }

  static validatePassword(password: string) {
    const hasUpperCase = /[A-Z]/;
    const hasLowerCase = /[a-z]/;
    const hasDigits = /[0-9]/;
    const hasSpecialCharacters = /[!@#$%^&*(),.:"{}|<>]/;
    const isValidLength = password.length >= 8;

    if (
      !hasUpperCase.test(password) ||
      !hasLowerCase.test(password) ||
      !hasDigits.test(password) ||
      !hasSpecialCharacters.test(password) ||
      !isValidLength
    ) {
      return false;
    }
    return true;
  }

  static validateInternationalPhone(phone: string): boolean {
  // Убираем все пробелы, дефисы, скобки, точки
  const cleanedPhone = phone.replace(/[\s\-().+]/g, '');
  
  // Минимальная и максимальная длина международных номеров
  if (cleanedPhone.length < 4 || cleanedPhone.length > 15) {
    return false;
  }
  
  // Только цифры
  if (!/^\d+$/.test(cleanedPhone)) {
    return false;
  }
  
  return true;
}

  static validateSignUpData(data: SignUpData): ValidationResult {
    const { username, email, password, phone } = data;

    if (!username || typeof username !== 'string' || username.trim().length === 0) {
      return { isValid: false, error: 'Неверное имя пользователя' };
    }

    if (
      !email ||
      typeof email !== 'string' ||
      email.trim().length === 0 ||
      !this.validateEmail(email)
    ) {
      return { isValid: false, error: 'Неверный адрес электронной почты' };
    }

    if (
      !password ||
      typeof password !== 'string' ||
      password.trim().length === 0 ||
      !this.validatePassword(password)
    ) {
      return {
        isValid: false,
        error: 'Пароль не соответствует критериям валидации',
      };
    }

    if(
      !phone ||
      typeof phone !== 'string' ||
      phone.trim().length === 0 ||
      !this.validateInternationalPhone(phone)
    ) {
      return {
        isValid: false,
        error: 'Неверный номер телефона',
      };
    }

    return { isValid: true, error: null };
  }

  static validateSignInData(data: SignInData): ValidationResult {
    const { email, password } = data;

    if (!email || typeof email !== 'string' || email.trim().length === 0) {
      return { isValid: false, error: 'Неверный адрес электронной почты' };
    }

    if (!password || typeof password !== 'string' || password.trim().length === 0) {
      return {
        isValid: false,
        error: 'Пароль не соответствует критериям валидации',
      };
    }

    return { isValid: true, error: null };
  }

  static associate(models: DbModels): void {
    // User → Properties (владелец)
    User.hasMany(models.Property, {
      foreignKey: 'user_id',
      as: 'properties',
    });

    // User → Bookings
    User.hasMany(models.Booking, {
      foreignKey: 'user_id',
      as: 'bookings',
    });

    // User → Reviews
    User.hasMany(models.Review, {
      foreignKey: 'user_id',
      as: 'reviews',
    });

    // User → Favorites
    User.hasMany(models.Favorite, {
      foreignKey: 'user_id',
      as: 'favorites',
    });
  }
}

export default (sequelize: Sequelize): typeof User => {
  User.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      role: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'client',
        validate: {
          isIn: [['client', 'owner', 'admin']],
        },
      },
      phone: DataTypes.STRING(20),
      avatar: { type: DataTypes.TEXT, defaultValue: null, allowNull: true },
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'users',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
  );

  return User;
};
