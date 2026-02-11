'use strict';
const db = require('../db/models');

async function createReview(req, res, next) {
  try {
    // ЛОГИРОВАНИЕ В НАЧАЛЕ ФУНКЦИИ - ДО ЛЮБОЙ ОБРАБОТКИ
    console.log('\n=== CREATE REVIEW DEBUG START ===');
    console.log('Timestamp:', new Date().toISOString());
    console.log('Function called!'); // Это должно точно вывестись
    console.log('req.method:', req.method);
    console.log('req.url:', req.url);
    console.log(
      'req.headers.authorization:',
      req.headers.authorization ? 'PRESENT' : 'MISSING',
    );

    const userId = res.locals?.user?.id;
    const { bookingId, propertyId, rating, comment } = req.body || {};

    console.log('res.locals.user:', JSON.stringify(res.locals?.user));
    console.log('userId:', userId);
    console.log('req.body:', JSON.stringify(req.body));
    console.log('bookingId:', bookingId);
    console.log('propertyId:', propertyId);
    console.log('rating:', rating, 'type:', typeof rating);
    console.log('comment:', comment, 'length:', comment?.length);
    console.log('=== CREATE REVIEW DEBUG END ===\n');

    if (!userId) {
      console.log('ERROR: No userId');
      return res
        .status(401)
        .json({ statusCode: 401, message: 'Unauthorized', data: null, error: null });
    }

    // Валидация: нужен либо bookingId, либо propertyId
    if (!bookingId && !propertyId) {
      console.log('ERROR: Neither bookingId nor propertyId provided');
      return res.status(400).json({
        statusCode: 400,
        message: 'Either bookingId or propertyId is required',
        data: null,
        error: null,
      });
    }

    // Валидация rating и comment
    // Преобразуем rating в число, если это возможно
    const ratingNum = typeof rating === 'number' ? rating : parseInt(String(rating), 10);
    console.log('ratingNum after conversion:', ratingNum, 'isNaN:', isNaN(ratingNum));
    console.log('comment validation:', {
      exists: !!comment,
      isString: typeof comment === 'string',
      trimmedLength: comment?.trim()?.length,
    });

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
      return res.status(400).json({
        statusCode: 400,
        message:
          'Invalid payload: rating must be 1-5 (integer) and comment must be at least 50 characters',
        data: null,
        error: null,
      });
    }

    let finalPropertyId;

    // Если передан bookingId - используем его (для обратной совместимости)
    if (bookingId) {
      const booking = await db.Booking.findOne({
        where: { id: bookingId, user_id: userId },
      });
      if (!booking)
        return res.status(404).json({
          statusCode: 404,
          message: 'Booking not found',
          data: null,
          error: null,
        });
      if (booking.status !== 'completed')
        return res.status(400).json({
          statusCode: 400,
          message: 'Only completed bookings can be reviewed',
          data: null,
          error: null,
        });
      const existing = await db.Review.findOne({ where: { booking_id: bookingId } });
      if (existing)
        return res.status(409).json({
          statusCode: 409,
          message: 'Review already exists for this booking',
          data: null,
          error: null,
        });
      finalPropertyId = booking.property_id;
    } else {
      // Если передан propertyId напрямую - используем его
      const property = await db.Property.findOne({ where: { id: propertyId } });
      if (!property)
        return res.status(404).json({
          statusCode: 404,
          message: 'Property not found',
          data: null,
          error: null,
        });
      finalPropertyId = propertyId;

      // Проверяем, не оставил ли пользователь уже отзыв для этого property (без bookingId)
      const existing = await db.Review.findOne({
        where: {
          property_id: propertyId,
          user_id: userId,
          booking_id: null,
        },
      });
      if (existing)
        return res.status(409).json({
          statusCode: 409,
          message: 'Review already exists for this property',
          data: null,
          error: null,
        });
    }

    const review = await db.Review.create({
      property_id: finalPropertyId,
      user_id: userId,
      booking_id: bookingId || null,
      rating: ratingNum,
      comment: comment.trim(),
    });
    await recalcPropertyRatings(finalPropertyId);
    return res
      .status(201)
      .json({ statusCode: 201, message: 'Review created', data: review, error: null });
  } catch (error) {
    console.error('=== CREATE REVIEW ERROR ===');
    console.error('Error:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    return res.status(500).json({
      statusCode: 500,
      message: 'Failed to create review',
      data: null,
      error: error.message,
    });
  }
}

async function listPropertyReviews(req, res) {
  try {
    const { propertyId } = req.params || {};
    if (!propertyId)
      return res.status(400).json({
        statusCode: 400,
        message: 'Property id is required',
        data: null,
        error: null,
      });
    const reviews = await db.Review.findAll({
      where: { property_id: propertyId },
      include: [{ model: db.User, as: 'user', attributes: ['id', 'name', 'avatar'] }],
      order: [['created_at', 'DESC']],
    });
    return res
      .status(200)
      .json({ statusCode: 200, message: 'OK', data: reviews, error: null });
  } catch (error) {
    return res
      .status(500)
      .json({ statusCode: 500, message: 'Failed to load reviews', data: null, error });
  }
}

async function updateReview(req, res) {
  try {
    const userId = res.locals?.user?.id;
    const { id } = req.params || {};
    const { rating, comment } = req.body || {};
    if (!userId)
      return res
        .status(401)
        .json({ statusCode: 401, message: 'Unauthorized', data: null, error: null });
    if (!id)
      return res.status(400).json({
        statusCode: 400,
        message: 'Review id is required',
        data: null,
        error: null,
      });
    const review = await db.Review.findOne({ where: { id } });
    if (!review)
      return res
        .status(404)
        .json({ statusCode: 404, message: 'Review not found', data: null, error: null });
    if (review.user_id !== userId)
      return res
        .status(403)
        .json({ statusCode: 403, message: 'Forbidden', data: null, error: null });
    const updateData = {};
    if (typeof rating === 'number') {
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res
          .status(400)
          .json({ statusCode: 400, message: 'Invalid rating', data: null, error: null });
      }
      updateData.rating = rating;
    }
    if (typeof comment === 'string') updateData.comment = comment;
    if (!Object.keys(updateData).length)
      return res
        .status(400)
        .json({ statusCode: 400, message: 'Nothing to update', data: null, error: null });
    await review.update(updateData);
    await recalcPropertyRatings(review.property_id);
    return res
      .status(200)
      .json({ statusCode: 200, message: 'Review updated', data: review, error: null });
  } catch (error) {
    return res
      .status(500)
      .json({ statusCode: 500, message: 'Failed to update review', data: null, error });
  }
}

async function deleteReview(req, res) {
  try {
    const userId = res.locals?.user?.id;
    const userRole = res.locals?.user?.role;
    const { id } = req.params || {};
    if (!userId)
      return res
        .status(401)
        .json({ statusCode: 401, message: 'Unauthorized', data: null, error: null });
    if (!id)
      return res.status(400).json({
        statusCode: 400,
        message: 'Review id is required',
        data: null,
        error: null,
      });
    const review = await db.Review.findOne({ where: { id } });
    if (!review)
      return res
        .status(404)
        .json({ statusCode: 404, message: 'Review not found', data: null, error: null });
    const isOwner = review.user_id === userId;
    const isAdmin = userRole === 'admin';
    if (!isOwner && !isAdmin)
      return res
        .status(403)
        .json({ statusCode: 403, message: 'Forbidden', data: null, error: null });
    const propertyId = review.property_id;
    await review.destroy();
    await recalcPropertyRatings(propertyId);
    return res
      .status(200)
      .json({ statusCode: 200, message: 'Review deleted', data: null, error: null });
  } catch (error) {
    return res
      .status(500)
      .json({ statusCode: 500, message: 'Failed to delete review', data: null, error });
  }
}

async function listMyReviews(req, res) {
  try {
    const userId = res.locals?.user?.id;
    if (!userId)
      return res
        .status(401)
        .json({ statusCode: 401, message: 'Unauthorized', data: null, error: null });
    const reviews = await db.Review.findAll({
      where: { user_id: userId },
      include: [
        {
          model: db.Property,
          as: 'property',
          attributes: ['id', 'title', 'main_photo', 'average_rating'],
        },
        {
          model: db.Booking,
          as: 'booking',
          attributes: ['id', 'check_in', 'check_out', 'status'],
        },
      ],
      order: [['created_at', 'DESC']],
    });
    return res
      .status(200)
      .json({ statusCode: 200, message: 'OK', data: reviews, error: null });
  } catch (error) {
    return res
      .status(500)
      .json({ statusCode: 500, message: 'Failed to load my reviews', data: null, error });
  }
}

async function recalcPropertyRatings(propertyId) {
  const stats = await db.Review.findAll({
    where: { property_id: propertyId },
    attributes: [
      [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'count'],
      [db.Sequelize.fn('AVG', db.Sequelize.col('rating')), 'avg'],
    ],
    raw: true,
  });
  const count = Number((stats?.[0] || {}).count || 0);
  const avgRaw = Number((stats?.[0] || {}).avg || 0);
  const avgRounded = Math.round(avgRaw * 10) / 10;
  await db.Property.update(
    { reviews_count: count, average_rating: avgRounded },
    { where: { id: propertyId } },
  );
}

module.exports = {
  createReview,
  listPropertyReviews,
  updateReview,
  deleteReview,
  listMyReviews,
};
