'use strict';
import { Request } from 'express';
import db from '../db/models';
import formatResponse from '../utils/formatResponse';
import { TypedResponse } from '../types';

export async function listMyFavorites(_req: Request, res: TypedResponse) {
  try {
    const userId = res.locals?.user?.id;
    if (!userId) return res.status(401).json(formatResponse(401, 'Unauthorized'));
    const favorites = await db.Favorite.findAll({
      where: { user_id: userId },
      include: [
        {
          model: db.Property,
          as: 'property',
          attributes: ['id', 'title', 'main_photo', 'average_rating', 'price_per_night', 'reviews_count'],
        },
      ],
      order: [['created_at', 'DESC']],
    });
    return res.status(200).json(formatResponse(200, 'OK', favorites));
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('favorites/me error:', error);
    return res.status(500).json(formatResponse(500, 'Failed to load favorites', null, error));
  }
}

export async function addFavorite(req: Request, res: TypedResponse) {
  try {
    const userId = res.locals?.user?.id;
    const { propertyId } = (req.params || {}) as { propertyId?: string };
    if (!userId) return res.status(401).json(formatResponse(401, 'Unauthorized'));
    if (!propertyId) return res.status(400).json(formatResponse(400, 'Property id is required'));
    const property = await db.Property.findByPk(propertyId);
    if (!property) return res.status(404).json(formatResponse(404, 'Property not found'));
    const [fav, created] = await db.Favorite.findOrCreate({
      where: { user_id: userId, property_id: propertyId },
      defaults: { user_id: userId, property_id: propertyId },
    });
    if (!created) return res.status(200).json(formatResponse(200, 'Already in favorites', fav));
    return res.status(201).json(formatResponse(201, 'Added to favorites', fav));
  } catch (error) {
    return res.status(500).json(formatResponse(500, 'Failed to add favorite', null, error));
  }
}

export async function removeFavorite(req: Request, res: TypedResponse) {
  try {
    const userId = res.locals?.user?.id;
    const { propertyId } = (req.params || {}) as { propertyId?: string };
    if (!userId) return res.status(401).json(formatResponse(401, 'Unauthorized'));
    if (!propertyId) return res.status(400).json(formatResponse(400, 'Property id is required'));
    const deleted = await db.Favorite.destroy({ where: { user_id: userId, property_id: propertyId } });
    if (!deleted) return res.status(404).json(formatResponse(404, 'Favorite not found'));
    return res.status(200).json(formatResponse(200, 'Removed from favorites'));
  } catch (error) {
    return res.status(500).json(formatResponse(500, 'Failed to remove favorite', null, error));
  }
}


