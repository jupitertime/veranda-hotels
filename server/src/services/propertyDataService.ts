import db from '../db/models';

/**
 * Сервис для получения данных о недвижимости из PostgreSQL БД
 * Используется для предоставления контекста AI ассистенту
 */
class PropertyDataService {
  /**
   * Получает все объекты недвижимости из БД с полной информацией
   * Включает: локацию, удобства, рейтинги
   */
  async getAllProperties() {
    try {
      const properties = await (db.Property as any).findAll({
        include: [
          {
            model: db.Location,
            as: 'location',
            attributes: ['country', 'city', 'address'],
          },
          {
            model: db.Amenity,
            as: 'amenities',
            attributes: ['title'],
            through: { attributes: [] }, // Не включаем промежуточную таблицу
          },
        ],
        attributes: [
          'id',
          'title',
          'description',
          'price_per_night',
          'bedrooms',
          'bathrooms',
          'max_guest',
          'square_meters',
          'average_rating',
          'reviews_count',
        ],
        limit: 50, // Ограничиваем для производительности
      });

      console.log(`📊 Загружено ${properties.length} объектов из БД`);
      return properties;
    } catch (error) {
      console.error('❌ Ошибка загрузки данных из БД:', error);
      return [];
    }
  }

  /**
   * Форматирует данные для передачи в AI
   * Преобразует Sequelize модели в удобный формат
   */
  formatPropertiesForAI(properties: any[]) {
    return properties.map((property) => {
      const data = property.get({ plain: true });

      return {
        id: data.id,
        title: data.title,
        description: data.description,
        price: parseFloat(data.price_per_night),
        location: data.location
          ? `${data.location.city}, ${data.location.country}`
          : 'Не указано',
        address: data.location?.address || 'Не указано',
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        maxGuests: data.max_guest,
        squareMeters: data.square_meters ? parseFloat(data.square_meters) : null,
        rating: data.average_rating ? parseFloat(data.average_rating) : null,
        reviewsCount: data.reviews_count,
        amenities: data.amenities
          ? data.amenities.map((a: any) => a.title).join(', ')
          : 'Не указано',
      };
    });
  }

  /**
   * Получает статистику для AI контекста
   */
  async getStatsSummary() {
    try {
      const properties = await this.getAllProperties();

      if (properties.length === 0) {
        return 'База данных пуста. Объекты недвижимости еще не добавлены.';
      }

      const formattedData = this.formatPropertiesForAI(properties);

      const totalProperties = formattedData.length;
      const avgPrice = Math.round(
        formattedData.reduce((sum, p) => sum + (p.price || 0), 0) / totalProperties
      );
      const minPrice = Math.min(...formattedData.map((p) => p.price || 0));
      const maxPrice = Math.max(...formattedData.map((p) => p.price || 0));

      return `Всего ${totalProperties} объектов. Цены от ${minPrice} до ${maxPrice} руб/ночь. Средняя цена: ${avgPrice} руб.`;
    } catch (error) {
      console.error('Ошибка получения статистики:', error);
      return 'Не удалось загрузить статистику';
    }
  }

  /**
   * Ищет объекты по городу/стране
   */
  async searchByLocation(query: string) {
    try {
      const properties = await (db.Property as any).findAll({
        include: [
          {
            model: db.Location,
            as: 'location',
            where: {
              [db.Sequelize.Op.or]: [
                { city: { [db.Sequelize.Op.iLike]: `%${query}%` } },
                { country: { [db.Sequelize.Op.iLike]: `%${query}%` } },
              ],
            },
          },
          {
            model: db.Amenity,
            as: 'amenities',
            attributes: ['title'],
            through: { attributes: [] },
          },
        ],
        limit: 20,
      });

      return this.formatPropertiesForAI(properties);
    } catch (error) {
      console.error('Ошибка поиска по локации:', error);
      return [];
    }
  }

  /**
   * Ищет объекты по диапазону цен
   */
  async searchByPriceRange(minPrice?: number, maxPrice?: number) {
    try {
      const where: any = {};

      if (minPrice !== undefined || maxPrice !== undefined) {
        where.price_per_night = {};
        if (minPrice !== undefined) where.price_per_night[db.Sequelize.Op.gte] = minPrice;
        if (maxPrice !== undefined) where.price_per_night[db.Sequelize.Op.lte] = maxPrice;
      }

      const properties = await (db.Property as any).findAll({
        where,
        include: [
          {
            model: db.Location,
            as: 'location',
          },
          {
            model: db.Amenity,
            as: 'amenities',
            attributes: ['title'],
            through: { attributes: [] },
          },
        ],
        limit: 20,
        order: [['price_per_night', 'ASC']],
      });

      return this.formatPropertiesForAI(properties);
    } catch (error) {
      console.error('Ошибка поиска по цене:', error);
      return [];
    }
  }

  /**
   * Ищет объекты по удобствам (по названиям удобств)
   * @param amenityTitles - массив названий удобств для поиска (например: ['Бассейн', 'Wi-Fi'])
   */
  async searchByAmenities(amenityTitles: string[]) {
    try {
      if (!amenityTitles || amenityTitles.length === 0) {
        return [];
      }

      // Сначала находим ID удобств по названиям (точное совпадение или частичное)
      const amenities = await (db.Amenity as any).findAll({
        where: {
          [db.Sequelize.Op.or]: amenityTitles.map(title => ({
            title: {
              [db.Sequelize.Op.iLike]: `%${title}%`
            }
          }))
        },
        attributes: ['id'],
      });

      const amenityIds = amenities.map((a: any) => a.id);

      if (amenityIds.length === 0) {
        return [];
      }

      // Ищем properties, которые имеют хотя бы одно из найденных удобств
      const properties = await (db.Property as any).findAll({
        include: [
          {
            model: db.Location,
            as: 'location',
          },
          {
            model: db.Amenity,
            as: 'amenities',
            where: {
              id: amenityIds
            },
            attributes: ['title'],
            through: { attributes: [] },
            required: true, // INNER JOIN - только properties с этими удобствами
          },
        ],
        limit: 50,
        distinct: true, // Важно для правильного подсчета при JOIN с amenities
      });

      return this.formatPropertiesForAI(properties);
    } catch (error) {
      console.error('Ошибка поиска по удобствам:', error);
      return [];
    }
  }

  /**
   * Получает все доступные удобства из БД
   */
  async getAllAmenities() {
    try {
      const amenities = await (db.Amenity as any).findAll({
        attributes: ['id', 'title', 'icon'],
        order: [['title', 'ASC']],
      });
      return amenities.map((a: any) => ({
        id: a.id,
        title: a.title,
        icon: a.icon,
      }));
    } catch (error) {
      console.error('Ошибка получения списка удобств:', error);
      return [];
    }
  }
}

export default new PropertyDataService();
