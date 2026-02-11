import path from 'path';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import jwtConfig from '../config/jwtConfig';
import { JwtPayload, JwtTokens } from '../types';

// Загрузка переменных окружения
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });


const generateTokens = (payload: JwtPayload): JwtTokens => ({
  accessToken: jwt.sign(
    payload,
    process.env.ACCESS_TOKEN_SECRET as string,
    { expiresIn: jwtConfig.access.expiresIn / 1000 } // JWT принимает секунды
  ),
  refreshToken: jwt.sign(
    payload,
    process.env.REFRESH_TOKEN_SECRET as string,
    { expiresIn: jwtConfig.refresh.expiresIn / 1000 } // JWT принимает секунды
  ),
});

export default generateTokens;
