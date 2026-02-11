import { Request, Response } from 'express';
import { TypedResponse } from '../types';
import formatResponse from '../utils/formatResponse';
const db = require('../db/models').default;
const { Amenity } = db;

export default class AmenityController {
  // GET /api/amenities
  // Получение всех удобств
  static async getAllAmenities(req: Request, res: TypedResponse): Promise<void> {
    try {
      const amenities = await Amenity.findAll({
        order: [['title', 'ASC']],
        attributes: ['id', 'title', 'icon'],
      });

      res.status(200).json(formatResponse(200, 'Удобства успешно получены', amenities));
    } catch (error) {
      console.error('Error fetching amenities:', error);
      res.status(500).json(formatResponse(500, 'Внутренняя ошибка сервера', null, error));
    }
  }
}

