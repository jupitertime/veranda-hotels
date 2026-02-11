import { Request, NextFunction } from 'express';
import { TypedResponse, RequestWithFiles } from '../types';
import propertyService from '../services/properties.services';
import formatResponse from '../utils/formatResponse';
import db from '../db/models';
import path from 'path';

// Extract models from db
const { Property, Location, User, Amenity, Review } = db as any;

class PropertyController {
  //POST /api/properties
  //Создание нового объекта недвижимости
  async createProperty(
    req: Request,
    res: TypedResponse,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = res.locals?.user?.id;
      if (!userId) {
        res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
        return;
      }

      const property = await propertyService.createProperty(userId, req.body);
      res
        .status(201)
        .json(formatResponse(201, 'Property created successfully', property, null));
    } catch (error: any) {
      const message = error.message || 'Failed to create property';
      const statusCode =
        error.statusCode || (error.message?.includes('not found') ? 404 : 500);
      res.status(statusCode).json(formatResponse(statusCode, message, null, error));
    }
  }

  //GET /api/properties/:id
  //Получение объекта по ID
  // Используется отдельная экспортируемая функция getPropertyById ниже

  //GET /api/properties
  //Поиск и фильтрация объектов
  async searchProperties(
    req: Request,
    res: TypedResponse,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await propertyService.searchProperties(req.query);
      res.status(200).json(formatResponse(200, 'OK', result, null));
    } catch (error: any) {
      const message = error.message || 'Failed to search properties';
      const statusCode =
        error.statusCode ||
        (error.message?.includes('Invalid date') || error.message?.includes('Check-out')
          ? 400
          : 500);
      res.status(statusCode).json(formatResponse(statusCode, message, null, error));
    }
  }

  //PUT /api/properties/:id
  //Обновление объекта
  async updateProperty(
    req: Request,
    res: TypedResponse,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = res.locals?.user?.id;
      if (!userId) {
        res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
        return;
      }

      const { id } = req.params;
      if (!id) {
        res.status(400).json(formatResponse(400, 'Property id is required', null, null));
        return;
      }

      const property = await propertyService.updateProperty(id, userId, req.body);
      res
        .status(200)
        .json(formatResponse(200, 'Property updated successfully', property, null));
    } catch (error: any) {
      const message = error.message || 'Failed to update property';
      const statusCode =
        error.statusCode ||
        (error.message?.includes('not found')
          ? 404
          : error.message?.includes('denied')
          ? 403
          : 500);
      res.status(statusCode).json(formatResponse(statusCode, message, null, error));
    }
  }

  //DELETE /api/properties/:id
  //Удаление объекта
  async deleteProperty(
    req: Request,
    res: TypedResponse,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = res.locals?.user?.id;
      if (!userId) {
        res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
        return;
      }

      const { id } = req.params;
      if (!id) {
        res.status(400).json(formatResponse(400, 'Property id is required', null, null));
        return;
      }

      const isAdmin = res.locals?.user?.role === 'admin';
      const result = await propertyService.deleteProperty(id, userId, isAdmin);

      res
        .status(200)
        .json(
          formatResponse(
            200,
            result.message || 'Property deleted successfully',
            null,
            null,
          ),
        );
    } catch (error: any) {
      const message = error.message || 'Failed to delete property';
      const statusCode =
        error.statusCode ||
        (error.message?.includes('not found')
          ? 404
          : error.message?.includes('denied')
          ? 403
          : 500);
      res.status(statusCode).json(formatResponse(statusCode, message, null, error));
    }
  }

  //GET /api/properties/owner/:ownerId
  //Получение объектов владельца
  async getOwnerProperties(
    req: Request,
    res: TypedResponse,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { ownerId } = req.params;
      if (!ownerId) {
        res.status(400).json(formatResponse(400, 'Owner id is required', null, null));
        return;
      }

      const { page, limit } = req.query;
      const result = await propertyService.getOwnerProperties(
        ownerId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 20,
      );

      res.status(200).json(formatResponse(200, 'OK', result, null));
    } catch (error: any) {
      const message = error.message || 'Failed to get owner properties';
      res.status(500).json(formatResponse(500, message, null, error));
    }
  }

  //GET /api/properties/my
  //Получение своих объектов
  async getMyProperties(
    req: Request,
    res: TypedResponse,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = res.locals?.user?.id;
      if (!userId) {
        res.status(401).json(formatResponse(401, 'Unauthorized', null, null));
        return;
      }

      const { page, limit } = req.query;
      const result = await propertyService.getOwnerProperties(
        userId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 20,
      );

      res.status(200).json(formatResponse(200, 'OK', result, null));
    } catch (error: any) {
      const message = error.message || 'Failed to get my properties';
      res.status(500).json(formatResponse(500, message, null, error));
    }
  }

  // PATCH /api/admin/properties/:id/approve
  // Подтверждение объявления администратором
  async approveProperty(
  req: Request,
  res: TypedResponse,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params;
    if (!id) {
      res.status(400).json(formatResponse(400, 'Property id is required', null, null));
      return;
    }

    console.log('=== APPROVE CONTROLLER START ===');
    console.log('Property ID:', id);
    console.log('User:', {
      id: res.locals.user?.id,
      role: res.locals.user?.role,
      username: res.locals.user?.username
    });

    // Используем сервис для обновления поля is_approved
    const property = await propertyService.updateProperty(
      id,
      res.locals.user?.id,
      res.locals.user?.id,
      { is_approved: true },
      res.locals.user?.role,
    );

    console.log('✅ Property approved:', property?.id);
    
    res
      .status(200)
      .json(formatResponse(200, 'Объявление подтверждено', property, null));
  } catch (error: any) {
    console.error('❌ ERROR IN APPROVE CONTROLLER ===');
    console.error('Error type:', typeof error);
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    // Проверка на Sequelize ошибки
    if (error.name === 'SequelizeValidationError') {
      console.error('Validation errors:', error.errors);
      const message = error.errors?.map((e: any) => e.message).join(', ') || 'Validation error';
      res.status(400).json(formatResponse(400, message, null, error));
      return;
    }
    
    if (error.name === 'SequelizeDatabaseError') {
      console.error('Database error:', error.parent?.message);
      const message = 'Database error: ' + (error.parent?.message || error.message);
      res.status(500).json(formatResponse(500, message, null, error));
      return;
    }
    
    const message = error.message || 'Failed to approve property';
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json(formatResponse(statusCode, message, null, error));
  }
}

  // POST /api/properties/upload-photos
  // Загрузка фотографий для property
  async uploadPhotos(
    req: RequestWithFiles,
    res: TypedResponse,
    next: NextFunction,
  ): Promise<void> {
    try {
      if (!req.files || req.files.length === 0) {
        res
          .status(400)
          .json(formatResponse(400, 'No files uploaded', null, 'Files are required'));
        return;
      }

      // Формируем массив путей к загруженным файлам
      const photoPaths = req.files.map((file) => `/uploads/${file.filename}`);

      // Определяем главное фото (первое в массиве)
      const mainPhoto = photoPaths[0] || '';

      res.status(200).json(
        formatResponse(200, 'Photos uploaded successfully', {
          photos: photoPaths,
          main_photo: mainPhoto,
        }),
      );
    } catch (error: any) {
      // При ошибке удаляем загруженные файлы
      if (req.files) {
        const fs = require('fs');
        req.files.forEach((file) => {
          const filePath = path.join(__dirname, '..', 'uploads', file.filename);
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        });
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res
        .status(500)
        .json(formatResponse(500, 'Internal server error', null, errorMessage));
    }
  }
}

/**
 * GET /api/properties/:id
 * Получение детальной информации об объекте
 */
export const getPropertyById = async (
  req: Request,
  res: TypedResponse,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      res.status(400).json(formatResponse(400, 'Property id is required', null, null));
      return;
    }

    // Используем правильные алиасы, определенные в модели Property
    const property = await Property.findByPk(id, {
      include: [
        {
          model: Location,
          as: 'location', // lowercase, как в модели
          attributes: ['id', 'city', 'country', 'latitude', 'longitude'],
        },
        {
          model: User,
          as: 'owner', // lowercase, как в модели
          attributes: ['id', 'username', 'avatar', 'created_at'], // avatar, а не avatar_url в БД
        },
        {
          model: Amenity,
          as: 'amenities', // lowercase, как в модели
          through: { attributes: [] },
          attributes: ['id', 'title', 'icon'],
        },
        {
          model: Review,
          as: 'reviews', // lowercase, как в модели
          attributes: ['id', 'rating', 'comment', 'created_at'],
          include: [
            {
              model: User,
              as: 'user', // lowercase, как в модели Review
              attributes: ['id', 'username', 'avatar'], // avatar, а не avatar_url в БД
            },
          ],
          limit: 10,
          order: [['created_at', 'DESC']],
        },
      ],
    });

    if (!property) {
      res.status(404).json(formatResponse(404, 'Property not found', null, null));
      return;
    }

    // Увеличиваем счетчик просмотров
    await property.increment('views_count');

    // Преобразуем photos из JSON string в array
    const propertyData = property.toJSON() as any;
    if (propertyData.photos && typeof propertyData.photos === 'string') {
      try {
        propertyData.photos = JSON.parse(propertyData.photos);
      } catch (e) {
        // Если не JSON, оставляем как есть
      }
    }

    // Трансформируем данные для фронтенда: lowercase -> capitalized keys
    // Также переименовываем avatar в avatar_url для совместимости с фронтендом
    const transformedData: any = {
      ...propertyData,
      Location: propertyData.location,
      User: propertyData.owner
        ? {
            ...propertyData.owner,
            avatar_url: propertyData.owner.avatar, // Переименовываем avatar -> avatar_url для фронтенда
          }
        : null,
      Amenities: propertyData.amenities || [],
      Reviews: (propertyData.reviews || []).map((review: any) => {
        const { user, ...reviewWithoutUser } = review;
        return {
          ...reviewWithoutUser,
          User: user
            ? {
                ...user,
                avatar_url: user.avatar, // Переименовываем avatar -> avatar_url для фронтенда
              }
            : null,
        };
      }),
    };

    // Удаляем старые lowercase ключи
    delete transformedData.location;
    delete transformedData.owner;
    delete transformedData.amenities;
    delete transformedData.reviews;

    res.status(200).json(formatResponse(200, 'OK', { property: transformedData }, null));
  } catch (error: any) {
    console.error('Error fetching property:', error);
    const message = error.message || 'Failed to get property';
    const statusCode = error.message?.includes('not found') ? 404 : 500;
    res.status(statusCode).json(formatResponse(statusCode, message, null, error));
  }
};

export default new PropertyController();
