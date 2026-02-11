import { Request, Response, NextFunction } from 'express';
export const removeHttpHeader = (_req: Request, res: Response, next: NextFunction): void => {
  res.removeHeader('X-Powered-By');
  next();
};

export default removeHttpHeader;