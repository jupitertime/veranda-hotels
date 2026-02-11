import { Router } from 'express';

import { TypedResponse } from '../types';
import { Request, NextFunction } from 'express';

import propertyController from '../controllers/properties.controller';
import { getPropertyById } from '../controllers/properties.controller';

// Импорт middleware
import { verifyAccessToken } from '../middlewares/verifyTokens';
import propertyUpload from '../config/propertyUploadConfig';


// const { requireRole } = require('../middleware/roleCheck');
// const { validateProperty, validateUUID, validateSearch } = require('../middleware/validation');

// TypeScript версии 
// import { requireRole } from '../middleware/roleCheck';
// import { validateProperty, validateUUID, validateSearch } from '../middleware/validation';

const router = Router();

// Опциональная авторизация
const optionalAuth = (req: Request, res: TypedResponse, next: NextFunction): void => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.locals.user = undefined;
    return next();
  }
  return verifyAccessToken(req, res, next);
};

// =====================
// Правильный порядок рутов: 
// Статические (/my, /owner) первыми!
// Динамические (/:id) последними!
// =====================

//route   GET /api/properties
//desc    Поиск и фильтрация объектов
//access  Public

router.get(
  '/',
  // validateSearch,
  (req, res, next) => propertyController.searchProperties(req, res, next)
);

//route   GET /api/properties/my
 //desc    Получение своих объектов
 //access  Private (Owner/Admin)
 
 // /my должен быть выше /:id
 
router.get(
  '/my',
  verifyAccessToken,
  // requireRole('owner', 'admin'),
  (req, res, next) => propertyController.getMyProperties(req, res, next)
);


 //route   GET /api/properties/owner/:ownerId
 //desc    Получение объектов владельца
 //access  Public
 // /owner/:ownerId должен быть ПЕРЕД /:id (иначе /:id перехватит запрос)
 
router.get(
  '/owner/:ownerId',
  // validateUUID,
  (req, res, next) => propertyController.getOwnerProperties(req, res, next)
);

//route   GET /api/properties/:id
 //desc    Получение объекта по ID
 //access  Public (но с optionalAuth для проверки избранного)
 
 //  /:id ПОСЛЕДНИЙ среди GET роутов!

router.get(
  '/:id',
  // validateUUID,
  optionalAuth,
  getPropertyById
);

//route   POST /api/properties/upload-photos
//desc    Загрузка фотографий для property
//access  Private (Owner/Admin)

router.post(
  '/upload-photos',
  verifyAccessToken,
  propertyUpload.array('photos', 10), // Максимум 10 фотографий
  (req, res, next) => propertyController.uploadPhotos(req, res, next)
);

//route   POST /api/properties
//desc    Создание нового объекта
//access  Private (Owner/Admin)

router.post(
  '/',
  verifyAccessToken,
  // requireRole('owner', 'admin'),
  // validateProperty,
  (req, res, next) => propertyController.createProperty(req, res, next)
);

//route   PUT /api/properties/:id
//desc    Обновление объекта
//access  Private (Owner - только свои, Admin - любые)

router.put(
  '/:id',
  verifyAccessToken,
  // requireRole('owner', 'admin'),
  // validateUUID,
  (req, res, next) => propertyController.updateProperty(req, res, next)
);

//route   DELETE /api/properties/:id
//desc    Удаление объекта
//access  Private (Owner - только свои, Admin - любые)

router.delete(
  '/:id',
  verifyAccessToken,
  // requireRole('owner', 'admin'),
  // validateUUID,
  (req, res, next) => propertyController.deleteProperty(req, res, next)
);

export default router;