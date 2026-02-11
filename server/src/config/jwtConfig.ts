import { JwtConfig } from '../types';

/**
 * Конфигурация JWT токенов
 * 
 * access: короткоживущий токен для авторизации запросов (3 минуты)
 * refresh: долгоживущий токен для обновления пары токенов (24 часа)
 */
const jwtConfig: JwtConfig = {
  access: {
    expiresIn: 1000 * 60 * 10, // 10 минут в миллисекундах
  },
  refresh: {
    expiresIn: 1000 * 60 * 60 * 24, // 24 часа в миллисекундах
  },
};

export default jwtConfig;
