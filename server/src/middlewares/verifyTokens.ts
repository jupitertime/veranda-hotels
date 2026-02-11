import jwt from 'jsonwebtoken';
require('dotenv').config();
import { Request, NextFunction } from 'express';
import { TypedResponse, JwtPayload } from '../types';

// middlewares/verifyTokens.ts
export const verifyAccessToken = (
  req: Request,
  res: TypedResponse,
  next: NextFunction,
): void => {
  console.log('=== [1] VERIFY ACCESS TOKEN START ===');
  console.log('Request URL:', req.originalUrl);
  console.log('Request method:', req.method);
  console.log('Authorization header exists:', !!req.headers.authorization);
  
  try {
    if (!req.headers.authorization) {
      console.log('=== [1] ERROR: No authorization header ===');
      res.status(401).json({ message: 'НЕТ ТОКЕНА' });
      return;
    }

    const accessToken = req.headers.authorization.split(' ')[1];
    console.log('Token length:', accessToken.length);
    console.log('Token (first 20 chars):', accessToken.substring(0, 20) + '...');

    if (!process.env.ACCESS_TOKEN_SECRET) {
      console.error('ACCESS_TOKEN_SECRET не настроен в .env файле');
      res.status(500).json({ message: 'Ошибка конфигурации сервера' });
      return;
    }
    
    const payload = jwt.verify(
      accessToken,
      process.env.ACCESS_TOKEN_SECRET as string,
    ) as any;
    
    console.log('=== [1] Token payload decoded ===');
    console.log('Payload keys:', Object.keys(payload));
    console.log('Has user property:', !!payload.user);
    
    // Определяем структуру payload
    const userData = payload.user || payload;
    console.log('User data:', {
      id: userData.id,
      username: userData.username,
      email: userData.email,
      role: userData.role
    });
    
    res.locals.user = userData;
    
    console.log('=== [1] VERIFY ACCESS TOKEN END - SUCCESS ===');
    next();
  } catch (error) {
    console.log('=== [1] VERIFY ACCESS TOKEN ERROR ===');
    console.log('Error:', error);
    res.status(403).json({ message: 'Forbidden' });
  }
};
export const verifyRefreshToken = (
  req: Request,
  res: TypedResponse,
  next: NextFunction,
): void => {
  try {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
      res.status(401).json({ message: 'НЕТ ТОКЕНА' });
      return;
    }

    if (!process.env.REFRESH_TOKEN_SECRET) {
      console.error('REFRESH_TOKEN_SECRET не настроен в .env файле');
      res.status(500).json({ message: 'Ошибка конфигурации сервера' });
      return;
    }
    const { user } = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET as string,
    ) as JwtPayload;
    res.locals.user = user;

    next();
  } catch (error) {
    console.log('Invalid refresh token', error);
    res.clearCookie('refreshToken').status(401).json({ message: 'Unauthorized' });
    return;
  }
};

