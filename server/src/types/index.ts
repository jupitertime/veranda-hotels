import { Model, Optional } from 'sequelize';
import { Request, Response, NextFunction } from 'express';

// ============================================================================
// Атрибуты моделей базы данных
// ============================================================================

/**
 * Интерфейс для атрибутов модели User
 * Описывает все поля таблицы Users в базе данных
 */

export interface UserAttributes {
  /** Уникальный идентификатор пользователя */
  id: string;
  /** Имя пользователя */
  username: string;
  /** Email пользователя (уникальный) */
  email: string;
  /** Хешированный пароль пользователя */
  password: string;
  /** Путь к аватару пользователя */
  avatar?: string | null;
  /** Роль пользователя */
  role?: string;
  /** Телефон пользователя */
  phone: string;
  /** Дата создания записи */
  createdAt?: Date;
  /** Дата последнего обновления записи */
  updatedAt?: Date;
}

/**
 * Интерфейс для создания пользователя
 * id генерируется автоматически, avatar и activationToken опциональны
 */
export interface UserCreationAttributes
  extends Optional<UserAttributes, 'id' | 'avatar'> {}

/**
 * Интерфейс для атрибутов модели Task
 * Описывает все поля таблицы Tasks в базе данных
 */
export interface PropertyAttributes {
  /** Уникальный идентификатор недвижимости */
  id: string;
  /** Название недвижимости */
  title: string;
  /** Описание недвижимости */
  description: string;
  /** Статус выполнения задачи */
  status: boolean;
  /** ID пользователя-владельца недвижимости */
  user_id: number;
  /** ID локации недвижимости */
  location_id: number;
  /** Дата создания записи */
  createdAt?: Date;
  /** Дата последнего обновления записи */
  updatedAt?: Date;
}

/**
 * Интерфейс для создания задачи
 * id генерируется автоматически
 */

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface BookingAttributes {
  id: string;
  property_id: string;
  user_id: string;
  check_in: string;
  check_out: string;
  guests_count: number;
  nights_count: number;
  base_price_per_night: number;
  total_price: number;
  status: BookingStatus;
  cancellation_reason: string | null;
  cancelled_by: string | null;
  cancelled_at: Date | null;
  special_requests: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface BookingCreationAttributes extends Optional<BookingAttributes, 'id' | 'status' | 'cancellation_reason' | 'cancelled_by' | 'cancelled_at' | 'special_requests'> {}

// ============================================================================
// Классы моделей Sequelize
// ============================================================================

/**
 * Класс модели User с типами Sequelize
 * Используется для типизации операций с таблицей Users
 */
export class UserModel
  extends Model<UserAttributes, UserCreationAttributes>
  implements UserAttributes
{
  declare id: string;
  declare username: string;
  declare email: string;
  declare password: string;
  declare avatar?: string | null;
  declare phone: string;
  declare role?: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  /** Ассоциации с другими моделями */
  static associate?: (models: DbModels) => void;
  /** Валидация email */
  static validateEmail?: (email: string) => boolean;
  /** Валидация пароля */
  static validatePassword?: (password: string) => boolean;
  /** Валидация данных при входе */
  static validateSignInData?: (data: SignInData) => ValidationResult;
  /** Валидация данных при регистрации */
  static validateSignUpData?: (data: SignUpData) => ValidationResult;
}


export class BookingModel extends Model<BookingAttributes, BookingCreationAttributes> implements BookingAttributes {
  declare id: string;
  declare property_id: string;
  declare user_id: string;
  declare check_in: string;
  declare check_out: string;
  declare guests_count: number;
  declare nights_count: number;
  declare base_price_per_night: number;
  declare total_price: number;
  declare status: BookingStatus;
  declare cancellation_reason: string | null;
  declare cancelled_by: string | null;
  declare cancelled_at: Date | null;
  declare special_requests: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate?: (models: DbModels) => void;
}

// ============================================================================
// Интерфейсы для API ответов
// ============================================================================

/**
 * Интерфейс для стандартного ответа API
 * Все ответы сервера унифицированы через этот формат
 * @template T - тип данных в поле data
 */
export interface ApiResponse<T = unknown> {
  /** HTTP статус код */
  statusCode: number;
  /** Текстовое сообщение, описывающее статус ответа */
  message: string;
  /** Данные, которые сервер возвращает клиенту */
  data: T | null;
  /** Объект с ошибкой, если она возникла */
  error: unknown;
}

// ============================================================================
// Интерфейсы для аутентификации
// ============================================================================

/**
 * Данные для входа в систему
 */
export interface SignInData {
  email: string;
  password: string;
}

/**
 * Данные для регистрации
 */
export interface SignUpData {
  username: string;
  email: string;
  password: string;
  phone: string;
  role?: string;
  avatar?: string;
}

/**
 * Результат валидации данных
 */
export interface ValidationResult {
  /** Флаг валидности данных */
  isValid: boolean;
  /** Сообщение об ошибке (если есть) */
  error: string | null;
}

/**
 * Payload для JWT токенов
 */
export interface JwtPayload {
  user: Omit<UserAttributes, 'password'>;
}

/**
 * Пара JWT токенов (access и refresh)
 */
export interface JwtTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * Конфигурация JWT токенов
 */
export interface JwtConfig {
  access: {
    expiresIn: number;
  };
  refresh: {
    expiresIn: number;
  };
}

/**
 * Конфигурация cookies
 */
export interface CookieConfig {
  httpOnly: boolean;
  maxAge: number;
}

// ============================================================================
// Интерфейсы для базы данных
// ============================================================================

/**
 * Типы диалектов Sequelize
 */
export type SequelizeDialect = 'mysql' | 'postgres' | 'sqlite' | 'mariadb' | 'mssql';

/**
 * Интерфейс для конфигурации базы данных
 */
export interface DatabaseConfig {
  use_env_variable?: string;
  database?: string;
  username?: string;
  password?: string;
  host?: string;
  port?: number;
  dialect?: SequelizeDialect;
}

/**
 * Интерфейс для объекта моделей базы данных
 */
export interface DbModels {
  User: typeof UserModel;
  Booking: typeof BookingModel;
  [key: string]: unknown;
}

// ============================================================================
// Расширения Express типов
// ============================================================================

/**
 * Расширение интерфейса Response.locals для хранения данных пользователя и задачи
 */
export interface CustomLocals {
  user?: Omit<UserAttributes, 'password' & { role?: string }>;
  booking?: BookingModel;
}

/**
 * Расширенный тип Response с типизированными locals
 */
export interface TypedResponse extends Response {
  locals: CustomLocals;
}

/**
 * Тип для middleware функций
 */
export type MiddlewareFunction = (
  req: Request,
  res: TypedResponse,
  next: NextFunction,
) => void | Promise<void>;

// ============================================================================
// Интерфейсы для сервисов
// ============================================================================

/**
 * Данные для создания пользователя
 */
export interface CreateUserData {
  username: string;
  email: string;
  password: string;
  role?: string;
  avatar?: string;
  phone: string;
}

/**
 * Данные для обновления профиля пользователя
 */
export interface UpdateUserData {
  id: string;
  username?: string;
  email?: string;
  phone?: string;
}


export interface CreateBookingData {
  property_id: string;
  check_in: string;
  check_out: string;
  guests_count: number;
  special_requests?: string | null;
}

export interface UpdateBookingData {
  status?: BookingStatus;
  cancellation_reason?: string | null;
  cancelled_by?: string | null;
  special_requests?: string | null;
}

export interface BookingWithRelations extends BookingAttributes {
  property?: {
    id: string;
    title: string;
    main_photo: string | null;
    price_per_night: number;
  };
  user?: {
    id: string;
    username: string;
    email: string;
    avatar: string | null;
  };
}

// ============================================================================
// Интерфейсы для Email сервиса
// ============================================================================

/**
 * Результат отправки email
 */
export interface MailResult {
  success: boolean;
  messageId: string;
}

// ============================================================================
// Расширение типов для Multer
// ============================================================================

/**
 * Request с загруженным файлом
 */
export interface RequestWithFile extends Request {
  file?: Express.Multer.File;
}

/**
 * Request с массивом загруженных файлов
 */
export interface RequestWithFiles extends Request {
  files?: Express.Multer.File[];
}
