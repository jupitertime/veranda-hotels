import { CookieConfig } from '../types';

const cookieConfig: CookieConfig = {
  httpOnly: true,
  maxAge: 1000 * 60 * 60 * 24, // 24 часа в миллисекундах
};

export default cookieConfig;