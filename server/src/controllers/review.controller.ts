'use strict';
import { Request } from 'express';
import db from '../db/models';
import formatResponse from '../utils/formatResponse';
import { TypedResponse } from '../types';

export async function createReview(req: Request, res: TypedResponse) {
  try {
    console.log('\n=== CREATE REVIEW DEBUG START (TS) ===');
    console.log('Timestamp:', new Date().toISOString());
    console.log('req.method:', req.method);
    console.log('req.url:', req.url);
    console.log('req.body:', JSON.stringify(req.body));
    
    const userId = res.locals?.user?.id;
    const { bookingId, propertyId, rating, comment } = (req.body || {}) as {
      bookingId?: string;
      propertyId?: string;
      rating?: number;
      comment?: string;
    };

    console.log('userId:', userId);
    console.log('bookingId:', bookingId);
    console.log('propertyId:', propertyId);
    console.log('rating:', rating, 'type:', typeof rating);
    console.log('comment:', comment, 'length:', comment?.length);

    if (!userId) {
      console.log('ERROR: No userId');
      return res.status(401).json(formatResponse(401, 'Unauthorized'));
    }

    // Валидация: нужен либо bookingId, либо propertyId
    if (!bookingId && !propertyId) {
      console.log('ERROR: Neither bookingId nor propertyId provided');
      return res.status(400).json(formatResponse(400, 'Either bookingId or propertyId is required'));
    }

    // Валидация rating и comment
    const ratingNum = typeof rating === 'number' ? rating : parseInt(String(rating || ''), 10);
    console.log('ratingNum after conversion:', ratingNum, 'isNaN:', isNaN(ratingNum));

    if (
      isNaN(ratingNum) ||
      !Number.isInteger(ratingNum) ||
      ratingNum < 1 ||
      ratingNum > 5 ||
      !comment ||
      typeof comment !== 'string' ||
      comment.trim().length < 50
    ) {
      console.log('ERROR: Validation failed', {
        ratingNum,
        isNaN: isNaN(ratingNum),
        isInteger: Number.isInteger(ratingNum),
        ratingValid: ratingNum >= 1 && ratingNum <= 5,
        commentExists: !!comment,
        commentIsString: typeof comment === 'string',
        commentLength: comment?.trim()?.length,
      });
      return res.status(400).json(
        formatResponse(
          400,
          'Invalid payload: rating must be 1-5 (integer) and comment must be at least 50 characters'
        )
      );
    }

    let finalPropertyId: string;

    // Если передан bookingId - используем его (для обратной совместимости)
    if (bookingId) {
      const booking = await db.Booking.findOne({ where: { id: bookingId, user_id: userId } });
      if (!booking) {
        return res.status(404).json(formatResponse(404, 'Booking not found'));
      }
      // Проверка статуса бронирования больше не требуется - разрешаем отзывы без completed статуса
      const existing = await db.Review.findOne({ where: { booking_id: bookingId } });
      if (existing) {
        return res.status(409).json(formatResponse(409, 'Review already exists for this booking'));
      }
      finalPropertyId = booking.property_id as string;
    } else {
      // Если передан propertyId напрямую - используем его
      const property = await db.Property.findOne({ where: { id: propertyId } });
      if (!property) {
        return res.status(404).json(formatResponse(404, 'Property not found'));
      }
      finalPropertyId = propertyId as string;

      // Проверяем, не оставил ли пользователь уже отзыв для этого property (без bookingId)
      const existing = await db.Review.findOne({
        where: {
          property_id: propertyId,
          user_id: userId,
          booking_id: null,
        },
      });
      if (existing) {
        return res.status(409).json(formatResponse(409, 'Review already exists for this property'));
      }
    }

    const review = await db.Review.create({
      property_id: finalPropertyId,
      user_id: userId,
      booking_id: bookingId || null,
      rating: ratingNum,
      comment: comment.trim(),
    });
    await recalcPropertyRatings(finalPropertyId);
    console.log('Review created successfully:', review.id);
    return res.status(201).json(formatResponse(201, 'Review created', review));
  } catch (error: any) {
    console.error('=== CREATE REVIEW ERROR (TS) ===');
    console.error('Error:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    return res.status(500).json(formatResponse(500, 'Failed to create review', null, error));
  }
}

export async function listPropertyReviews(req: Request, res: TypedResponse) {
  try {
    const { propertyId } = (req.params || {}) as { propertyId?: string };
    if (!propertyId) {
      return res.status(400).json(formatResponse(400, 'Property id is required'));
    }
    const reviews = await db.Review.findAll({
      where: { property_id: propertyId },
      include: [{ model: db.User, as: 'user', attributes: ['id', 'username', 'avatar'] }],
      order: [['created_at', 'DESC']],
    });
    return res.status(200).json(formatResponse(200, 'OK', reviews));
  } catch (error) {
    return res.status(500).json(formatResponse(500, 'Failed to load reviews', null, error));
  }
}

export async function listMyReviews(_req: Request, res: TypedResponse) {
  try {
    const userId = res.locals?.user?.id;
    if (!userId) return res.status(401).json(formatResponse(401, 'Unauthorized'));
    const reviews = await db.Review.findAll({
      where: { user_id: userId },
      include: [
        { model: db.Property, as: 'property', attributes: ['id', 'title', 'main_photo', 'average_rating'] },
        { model: db.Booking, as: 'booking', attributes: ['id', 'check_in', 'check_out', 'status'] },
      ],
      order: [['created_at', 'DESC']],
    });
    return res.status(200).json(formatResponse(200, 'OK', reviews));
  } catch (error) {
    return res.status(500).json(formatResponse(500, 'Failed to load my reviews', null, error));
  }
}

export async function updateReview(req: Request, res: TypedResponse) {
  try {
    const userId = res.locals?.user?.id;
    const { id } = (req.params || {}) as { id?: string };
    const { rating, comment } = (req.body || {}) as { rating?: number; comment?: string };
    if (!userId) return res.status(401).json(formatResponse(401, 'Unauthorized'));
    if (!id) return res.status(400).json(formatResponse(400, 'Review id is required'));
    const review = await db.Review.findOne({ where: { id } });
    if (!review) return res.status(404).json(formatResponse(404, 'Review not found'));
    if (review.user_id !== userId) return res.status(403).json(formatResponse(403, 'Forbidden'));

    const updateData: Record<string, unknown> = {};
    if (typeof rating === 'number') {
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json(formatResponse(400, 'Invalid rating'));
      }
      updateData.rating = rating;
    }
    if (typeof comment === 'string') updateData.comment = comment;
    if (!Object.keys(updateData).length) return res.status(400).json(formatResponse(400, 'Nothing to update'));

    await review.update(updateData);
    await recalcPropertyRatings(review.property_id as string);
    return res.status(200).json(formatResponse(200, 'Review updated', review));
  } catch (error) {
    return res.status(500).json(formatResponse(500, 'Failed to update review', null, error));
  }
}

export async function deleteReview(req: Request, res: TypedResponse) {
  try {
    const userId = res.locals?.user?.id;
    const userRole = res.locals?.user?.role;
    const { id } = (req.params || {}) as { id?: string };
    if (!userId) return res.status(401).json(formatResponse(401, 'Unauthorized'));
    if (!id) return res.status(400).json(formatResponse(400, 'Review id is required'));
    const review = await db.Review.findOne({ where: { id } });
    if (!review) return res.status(404).json(formatResponse(404, 'Review not found'));
    const isOwner = review.user_id === userId;
    const isAdmin = userRole === 'admin';
    if (!isOwner && !isAdmin) return res.status(403).json(formatResponse(403, 'Forbidden'));
    const propertyId = review.property_id as string;
    await review.destroy();
    await recalcPropertyRatings(propertyId);
    return res.status(200).json(formatResponse(200, 'Review deleted'));
  } catch (error) {
    return res.status(500).json(formatResponse(500, 'Failed to delete review', null, error));
  }
}

async function recalcPropertyRatings(propertyId: string) {
  const stats = await db.Review.findAll({
    where: { property_id: propertyId },
    attributes: [
      [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'count'],
      [db.Sequelize.fn('AVG', db.Sequelize.col('rating')), 'avg'],
    ],
    raw: true,
  });
  const count = Number((stats?.[0] as any)?.count || 0);
  const avgRaw = Number((stats?.[0] as any)?.avg || 0);
  const avgRounded = Math.round(avgRaw * 10) / 10;
  await db.Property.update({ reviews_count: count, average_rating: avgRounded }, { where: { id: propertyId } });
}


