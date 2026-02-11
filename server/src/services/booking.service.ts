// eslint-disable-next-line @typescript-eslint/no-var-requires
const db = require('../db/models').default;
import { BookingAttributes, CreateBookingData, UpdateBookingData, BookingStatus } from '../types';
import { Op, Sequelize } from 'sequelize';

class BookingService {
  private calculateNights(checkIn: string, checkOut: string): number {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const diffTime = checkOutDate.getTime() - checkInDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }

  async checkAvailability(
    propertyId: string,
    checkIn: string,
    checkOut: string,
    excludeBookingId?: string
  ): Promise<boolean> {
    const whereClause: any = {
      property_id: propertyId,
      status: {
        [Op.in]: ['pending', 'confirmed']
      },
      [Op.or]: [
        {
          check_in: {
            [Op.between]: [checkIn, checkOut]
          }
        },
        {
          check_out: {
            [Op.between]: [checkIn, checkOut]
          }
        },
        {
          [Op.and]: [
            { check_in: { [Op.lte]: checkIn } },
            { check_out: { [Op.gte]: checkOut } }
          ]
        }
      ]
    };

    if (excludeBookingId) {
      whereClause.id = { [Op.ne]: excludeBookingId };
    }

    const conflictingBooking = await db.Booking.findOne({
      where: whereClause
    });

    return !conflictingBooking;
  }

  async createBooking(userId: string, data: CreateBookingData): Promise<BookingAttributes> {
    const property = await db.Property.findByPk(data.property_id);
    if (!property) {
      throw new Error('Property not found');
    }

    if (data.guests_count > property.max_guest) {
      throw new Error(`Maximum guests allowed is ${property.max_guest}`);
    }

    const isAvailable = await this.checkAvailability(
      data.property_id,
      data.check_in,
      data.check_out
    );

    if (!isAvailable) {
      throw new Error('Property is not available for the selected dates');
    }

    const nightsCount = this.calculateNights(data.check_in, data.check_out);
    if (nightsCount === 0) {
      throw new Error('Check-out date must be after check-in date');
    }

    const basePricePerNight = parseFloat(property.price_per_night.toString());
    const totalPrice = basePricePerNight * nightsCount;

    const statusToSet: BookingStatus = property.instant_book ? 'confirmed' : 'pending';

    const booking = await db.Booking.create({
      property_id: data.property_id,
      user_id: userId,
      check_in: data.check_in,
      check_out: data.check_out,
      guests_count: data.guests_count,
      nights_count: nightsCount,
      base_price_per_night: basePricePerNight,
      total_price: totalPrice,
      status: statusToSet,
      special_requests: data.special_requests || null
    });

    await db.Property.increment('bookings_count', {
      where: { id: data.property_id }
    });

    try {
      const ownerId = property.user_id;
      await db.Notification.create({
        user_id: ownerId,
        type: statusToSet === 'confirmed' ? 'booking_auto_confirmed' : 'booking_request',
        payload: {
          booking_id: booking.id,
          property_id: property.id,
          check_in: data.check_in,
          check_out: data.check_out,
          guests_count: data.guests_count,
          status: statusToSet,
        },
      });
      if (statusToSet === 'confirmed') {
        await db.Notification.create({
          user_id: userId,
          type: 'booking_confirmed',
          payload: {
            booking_id: booking.id,
            property_id: property.id,
            check_in: data.check_in,
            check_out: data.check_out,
            guests_count: data.guests_count,
            status: statusToSet,
          },
        });
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Failed to create notifications for booking:', e);
    }

    return booking.toJSON() as BookingAttributes;
  }

  async getBookingById(bookingId: string, userId?: string): Promise<BookingAttributes | null> {
    if (userId) {
      const booking = await db.Booking.findOne({
        where: { id: bookingId, user_id: userId },
        include: [
          {
            model: db.Property,
            as: 'property',
            attributes: ['id', 'title', 'main_photo', 'price_per_night']
          },
          {
            model: db.User,
            as: 'user',
            attributes: ['id', 'username', 'email', 'avatar']
          }
        ]
      });

      if (!booking) {
        const bookingAsOwner = await db.Booking.findOne({
          where: { id: bookingId },
          include: [
            {
              model: db.Property,
              as: 'property',
              where: { user_id: userId },
              attributes: ['id', 'title', 'main_photo', 'price_per_night']
            },
            {
              model: db.User,
              as: 'user',
              attributes: ['id', 'username', 'email', 'avatar']
            }
          ]
        });

        return bookingAsOwner ? bookingAsOwner.toJSON() as BookingAttributes : null;
      }

      return booking.toJSON() as BookingAttributes;
    }

    const booking = await db.Booking.findByPk(bookingId, {
      include: [
        {
          model: db.Property,
          as: 'property',
          attributes: ['id', 'title', 'main_photo', 'price_per_night']
        },
        {
          model: db.User,
          as: 'user',
          attributes: ['id', 'username', 'email', 'avatar']
        }
      ]
    });

    return booking ? booking.toJSON() as BookingAttributes : null;
  }

  async getUserBookings(userId: string, status?: BookingStatus): Promise<BookingAttributes[]> {
    try {
      const whereClause: any = { user_id: userId };
      if (status) {
        whereClause.status = status;
      }

      const bookings = await db.Booking.findAll({
        where: whereClause,
        include: [
          {
            model: db.Property,
            as: 'property',
            attributes: ['id', 'title', 'main_photo', 'price_per_night'],
            required: false // LEFT JOIN вместо INNER JOIN
          }
        ],
        order: [['created_at', 'DESC']]
      });

      return bookings.map((booking: any) => {
        const bookingData = booking.toJSON() as BookingAttributes;
        // Нормализуем total_price и base_price_per_night (могут быть DECIMAL строками)
        if (bookingData.total_price) {
          bookingData.total_price = Number(bookingData.total_price);
        }
        if (bookingData.base_price_per_night) {
          bookingData.base_price_per_night = Number(bookingData.base_price_per_night);
        }
        return bookingData;
      });
    } catch (error: any) {
      console.error('Error in getUserBookings:', error);
      console.error('Error stack:', error.stack);
      throw error;
    }
  }

  async getPropertyBookings(propertyId: string, userId: string): Promise<BookingAttributes[]> {
    const property = await db.Property.findOne({
      where: { id: propertyId, user_id: userId }
    });

    if (!property) {
      throw new Error('Property not found or access denied');
    }

    const bookings = await db.Booking.findAll({
      where: { property_id: propertyId },
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: ['id', 'username', 'email', 'avatar']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    return bookings.map((booking: any) => booking.toJSON() as BookingAttributes);
  }

  async updateBooking(
    bookingId: string,
    userId: string,
    userRole: string,
    data: UpdateBookingData
  ): Promise<BookingAttributes> {
    const booking = await db.Booking.findByPk(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    const property = await db.Property.findByPk(booking.property_id);
    const isOwner = booking.user_id === userId;
    const isPropertyOwner = property?.user_id === userId;
    const isAdmin = userRole === 'admin';

    if (!isOwner && !isPropertyOwner && !isAdmin) {
      throw new Error('Access denied');
    }

    const updateData: any = { ...data };

    if (data.status === 'cancelled' && booking.status !== 'cancelled') {
      updateData.cancelled_at = new Date();
      if (!updateData.cancelled_by) {
        if (isPropertyOwner) {
          updateData.cancelled_by = 'owner';
        } else if (isAdmin) {
          updateData.cancelled_by = 'admin';
        } else {
          updateData.cancelled_by = 'user';
        }
      }
    }

    if (data.status && data.status !== 'cancelled' && booking.status === 'cancelled') {
      updateData.cancellation_reason = null;
      updateData.cancelled_by = null;
      updateData.cancelled_at = null;
    }

    await booking.update(updateData);
    return booking.toJSON() as BookingAttributes;
  }

  async deleteBooking(bookingId: string, userId: string, userRole: string): Promise<void> {
    const booking = await db.Booking.findByPk(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    const property = await db.Property.findByPk(booking.property_id);
    const isOwner = booking.user_id === userId;
    const isPropertyOwner = property?.user_id === userId;
    const isAdmin = userRole === 'admin';

    if (!isOwner && !isPropertyOwner && !isAdmin) {
      throw new Error('Access denied');
    }

    await db.Property.decrement('bookings_count', {
      where: { id: booking.property_id }
    });

    await booking.destroy();
  }

  async confirmBooking(bookingId: string, userId: string): Promise<BookingAttributes> {
    const booking = await db.Booking.findByPk(bookingId);
    if (!booking) {
      throw new Error('Booking not found');
    }

    const property = await db.Property.findByPk(booking.property_id);
    if (!property || property.user_id !== userId) {
      throw new Error('Access denied');
    }

    if (booking.status !== 'pending') {
      throw new Error('Only pending bookings can be confirmed');
    }

    await booking.update({ status: 'confirmed' as BookingStatus });
    try {
      const property = await db.Property.findByPk(booking.property_id);
      await db.Notification.create({
        user_id: booking.user_id,
        type: 'booking_confirmed',
        payload: {
          booking_id: booking.id,
          property_id: booking.property_id,
          check_in: booking.check_in,
          check_out: booking.check_out,
          status: 'confirmed',
          owner_id: userId,
          property_title: property?.title,
        },
      });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Failed to create notification on confirm:', e);
    }
    return booking.toJSON() as BookingAttributes;
  }
}

export default new BookingService();

