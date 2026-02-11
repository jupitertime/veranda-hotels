import db from '../db/models/index';
import { Op } from 'sequelize';

interface DataContext {
  type: 'properties' | 'users' | 'bookings' | 'general';
  data: any;
  summary: string;
}

class DataAnalyzerService {
  /**
   * Определяет тип запроса и получает соответствующие данные
   */
  async getDataContext(message: string): Promise<DataContext> {
    const lowerMessage = message.toLowerCase();

    // Анализ недвижимости
    if (
      lowerMessage.includes('недвижим') ||
      lowerMessage.includes('объект') ||
      lowerMessage.includes('property') ||
      lowerMessage.includes('цена') ||
      lowerMessage.includes('комнат')
    ) {
      return await this.getPropertiesContext();
    }

    // Анализ пользователей
    if (
      lowerMessage.includes('пользовател') ||
      lowerMessage.includes('user') ||
      lowerMessage.includes('клиент') ||
      lowerMessage.includes('владел')
    ) {
      return await this.getUsersContext();
    }

    // Анализ бронирований
    if (
      lowerMessage.includes('бронирован') ||
      lowerMessage.includes('booking') ||
      lowerMessage.includes('заказ')
    ) {
      return await this.getBookingsContext();
    }

    // Общая статистика
    return await this.getGeneralContext();
  }

  /**
   * Получить контекст по недвижимости
   */
  private async getPropertiesContext(): Promise<DataContext> {
    const properties = await db.Property.findAll({
      attributes: [
        'id',
        'title',
        'price_per_night',
        'bedrooms',
        'bathrooms',
        'max_guest',
        'views_count',
        'bookings_count',
        'average_rating',
        'reviews_count',
      ],
      limit: 50,
      order: [['created_at', 'DESC']],
    });

    const totalCount = await db.Property.count();
    const avgPrice = await db.Property.findAll({
      attributes: [
        [db.sequelize.fn('AVG', db.sequelize.col('price_per_night')), 'avg_price'],
        [db.sequelize.fn('MIN', db.sequelize.col('price_per_night')), 'min_price'],
        [db.sequelize.fn('MAX', db.sequelize.col('price_per_night')), 'max_price'],
      ],
      raw: true,
    });

    return {
      type: 'properties',
      data: {
        properties: properties.map((p) => p.toJSON()),
        stats: {
          total: totalCount,
          avgPrice: avgPrice[0],
        },
      },
      summary: `В базе ${totalCount} объектов недвижимости. Средняя цена: ${avgPrice[0]?.avg_price || 0} руб/ночь`,
    };
  }

  /**
   * Получить контекст по пользователям
   */
  private async getUsersContext(): Promise<DataContext> {
    const users = await db.User.findAll({
      attributes: ['id', 'username', 'email', 'role', 'created_at'],
      limit: 50,
      order: [['created_at', 'DESC']],
    });

    const totalCount = await db.User.count();
    const roleStats = await db.User.findAll({
      attributes: [
        'role',
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count'],
      ],
      group: ['role'],
      raw: true,
    });

    return {
      type: 'users',
      data: {
        users: users.map((u) => ({
          id: u.id,
          username: u.username,
          role: u.role,
          created_at: u.createdAt,
        })),
        stats: {
          total: totalCount,
          byRole: roleStats,
        },
      },
      summary: `В системе ${totalCount} пользователей. Распределение по ролям: ${JSON.stringify(roleStats)}`,
    };
  }

  /**
   * Получить контекст по бронированиям
   */
  private async getBookingsContext(): Promise<DataContext> {
    const bookings = await db.Booking.findAll({
      attributes: [
        'id',
        'property_id',
        'user_id',
        'check_in',
        'check_out',
        'total_price',
        'status',
        'created_at',
      ],
      limit: 50,
      order: [['created_at', 'DESC']],
    });

    const totalCount = await db.Booking.count();
    const totalRevenue = await db.Booking.findAll({
      attributes: [
        [db.sequelize.fn('SUM', db.sequelize.col('total_price')), 'total_revenue'],
      ],
      raw: true,
    });

    const statusStats = await db.Booking.findAll({
      attributes: [
        'status',
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count'],
      ],
      group: ['status'],
      raw: true,
    });

    return {
      type: 'bookings',
      data: {
        bookings: bookings.map((b) => b.toJSON()),
        stats: {
          total: totalCount,
          totalRevenue: totalRevenue[0]?.total_revenue || 0,
          byStatus: statusStats,
        },
      },
      summary: `Всего бронирований: ${totalCount}. Общий доход: ${totalRevenue[0]?.total_revenue || 0} руб`,
    };
  }

  /**
   * Получить общий контекст
   */
  private async getGeneralContext(): Promise<DataContext> {
    const stats = await this.getGeneralStats();

    return {
      type: 'general',
      data: stats,
      summary: `Общая статистика: ${stats.properties.total} объектов, ${stats.users.total} пользователей, ${stats.bookings.total} бронирований`,
    };
  }

  /**
   * Получить общую статистику (публичный метод)
   */
  async getGeneralStats() {
    const [propertiesCount, usersCount, bookingsCount, reviewsCount] =
      await Promise.all([
        db.Property.count(),
        db.User.count(),
        db.Booking.count(),
        db.Review.count(),
      ]);

    const avgPropertyPrice = await db.Property.findAll({
      attributes: [
        [db.sequelize.fn('AVG', db.sequelize.col('price_per_night')), 'avg'],
      ],
      raw: true,
    });

    const totalRevenue = await db.Booking.findAll({
      attributes: [
        [db.sequelize.fn('SUM', db.sequelize.col('total_price')), 'total'],
      ],
      raw: true,
    });

    return {
      properties: {
        total: propertiesCount,
        avgPrice: avgPropertyPrice[0]?.avg || 0,
      },
      users: {
        total: usersCount,
      },
      bookings: {
        total: bookingsCount,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
      reviews: {
        total: reviewsCount,
      },
    };
  }
}

export default new DataAnalyzerService();
