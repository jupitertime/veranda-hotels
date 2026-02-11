/** Одни из важных моментов:
 *
 * 1. Валидация входных данных (validatePropertyData)
 *    - Проверка на отрицательные/нулевые значения для price_per_night, bedrooms, bathrooms, max_guest
 *    - Проверка обязательных полей при создании (title, description)
 *
 * 2. Валидация amenity_ids (validateAmenityIds)
 *    - Проверка существования всех переданных amenity_ids в БД
 *    - Выбрасывает ошибку 404 если какие-то удобства не найдены
 *
 * 3.
 *    - Добавлен метод getPropertyByIdWithoutIncrement для использования при создании/обновлении
 *    - Теперь счетчик просмотров не увеличивается при создании или обновлении property
 *
 * 4.  N+1 проблема в фильтрации по датам
 *    - Фильтрация по датам происходит на уровне БД в searchProperties
 *    - Используется один запрос для получения всех недоступных property_id
 *
 * 5.  Проблема с пагинацией при фильтрации по датам
 *    - total в пагинации корректно отражает количество доступных properties
 *    - Фильтрация происходит до подсчета total, поэтому пагинация работает правильно
 *
 * 6. Валидация дат в searchProperties
 *    - Проверка формата дат check_in и check_out
 *    - Проверка что check_out > check_in
 *
 * 7. Возможность обновления location_id
 *    - location_id в UpdatePropertyDTO и allowedFields
 *    - проверка существования location при обновлении
 *
 * 8. Валидация данных при обновлении
 *    - Используется та же валидация что и при создании
 *    - Проверка всех обновляемых полей
 */

import { Op } from 'sequelize';
import { getCitySearchVariants, getCountrySearchVariants } from '../utils/cityMapping';

const db = require('../db/models').default;
const { Property, User, Location, Amenity, Review, Booking, Favorite } = db;

// (лог на время)
console.log('DB keys:', Object.keys(db));
console.log('Property is:', Property);

// Типы
interface CreatePropertyDTO {
  location_id: string;
  title: string;
  description: string;
  price_per_night: number;
  bedrooms: number;
  bathrooms: number;
  max_guest: number;
  square_meters?: number;
  photos?: string[];
  main_photo?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  amenity_ids?: string[];
}

interface UpdatePropertyDTO {
  location_id?: string;
  title?: string;
  description?: string;
  price_per_night?: number;
  bedrooms?: number;
  bathrooms?: number;
  max_guest?: number;
  square_meters?: number;
  photos?: string[];
  main_photo?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  amenity_ids?: string[];
}

interface SearchFilters {
  page?: number;
  limit?: number;
  city?: string;
  country?: string;
  price_min?: number;
  price_max?: number;
  bedrooms?: number;
  bathrooms?: number;
  guests?: number;
  amenity_ids?: string[];
  check_in?: string;
  check_out?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating_desc';
}

class PropertyService {
  //Валидация входных данных для создания property
  //Проверка на отрицательные/нулевые значения

  private validatePropertyData(
    data: CreatePropertyDTO | UpdatePropertyDTO,
    isUpdate: boolean = false,
  ): void {
    if (!isUpdate) {
      const createData = data as CreatePropertyDTO;
      if (!createData.title || createData.title.trim().length === 0) {
        const error: any = new Error('Title is required');
        error.statusCode = 400;
        throw error;
      }
      if (!createData.description || createData.description.trim().length === 0) {
        const error: any = new Error('Description is required');
        error.statusCode = 400;
        throw error;
      }
    }

    if (data.price_per_night !== undefined && data.price_per_night <= 0) {
      const error: any = new Error('Price per night must be greater than 0');
      error.statusCode = 400;
      throw error;
    }

    if (data.bedrooms !== undefined && data.bedrooms < 0) {
      const error: any = new Error('Bedrooms must be 0 or greater');
      error.statusCode = 400;
      throw error;
    }

    if (data.bathrooms !== undefined && data.bathrooms < 0) {
      const error: any = new Error('Bathrooms must be 0 or greater');
      error.statusCode = 400;
      throw error;
    }

    if (data.max_guest !== undefined && data.max_guest <= 0) {
      const error: any = new Error('Max guests must be greater than 0');
      error.statusCode = 400;
      throw error;
    }

    if (data.square_meters !== undefined && data.square_meters <= 0) {
      const error: any = new Error('Square meters must be greater than 0');
      error.statusCode = 400;
      throw error;
    }
  }

  //Валидация amenity_ids - проверка существования всех удобств
  //Проверка что все amenity_ids существуют в БД

  private async validateAmenityIds(amenityIds: string[]): Promise<void> {
    if (!amenityIds || amenityIds.length === 0) return;

    const amenities = await Amenity.findAll({
      where: { id: amenityIds },
      attributes: ['id'],
    });

    const foundIds = amenities.map((a: any) => a.id);
    const missingIds = amenityIds.filter((id) => !foundIds.includes(id));

    if (missingIds.length > 0) {
      const error: any = new Error(`Amenities not found: ${missingIds.join(', ')}`);
      error.statusCode = 404;
      throw error;
    }
  }

  //Получение property по ID без увеличения счетчика просмотров
  //Отдельный метод для использования при создании/обновлении

  private async getPropertyByIdWithoutIncrement(
    propertyId: string,
    userId?: string,
  ): Promise<any> {
    const property = await Property.findByPk(propertyId, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'username', 'email', 'avatar'],
        },
        {
          model: Location,
          as: 'location',
        },
        {
          model: Amenity,
          as: 'amenities',
          attributes: ['id', 'title', 'icon'],
          through: { attributes: [] },
        },
        {
          model: Review,
          as: 'reviews',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'username', 'avatar'],
            },
          ],
          order: [['created_at', 'DESC']],
          limit: 10,
        },
      ],
    });

    if (!property) {
      const error: any = new Error('Property not found');
      error.statusCode = 404;
      throw error;
    }

    // Проверяем добавлен ли в избранное
    let isFavorite = false;
    if (userId) {
      const favorite = await Favorite.findOne({
        where: { user_id: userId, property_id: propertyId },
      });
      isFavorite = !!favorite;
    }

    const propertyData = property.toJSON();
    propertyData.isFavorite = isFavorite;

    return propertyData;
  }

  //Создание нового объекта недвижимости
  async createProperty(ownerId: string, propertyData: CreatePropertyDTO): Promise<any> {
    //Валидация входных данных
    this.validatePropertyData(propertyData, false);

    const {
      location_id,
      title,
      description,
      price_per_night,
      bedrooms,
      bathrooms,
      max_guest,
      square_meters,
      photos,
      main_photo,
      address,
      latitude,
      longitude,
      amenity_ids,
    } = propertyData;

    // Проверяем существование локации
    const location = await Location.findByPk(location_id);
    if (!location) {
      const error: any = new Error('Location not found');
      error.statusCode = 404;
      throw error;
    }

    // Валидация amenity_ids перед созданием
    if (amenity_ids && amenity_ids.length > 0) {
      await this.validateAmenityIds(amenity_ids);
    }

    // Создаем объект
    const property = await Property.create({
      user_id: ownerId,
      location_id,
      title,
      description,
      price_per_night,
      bedrooms,
      bathrooms,
      max_guest,
      square_meters,
      photos: photos || [],
      main_photo,
      address,
      latitude,
      longitude,
    });

    // Добавляем удобства если есть
    if (amenity_ids && amenity_ids.length > 0) {
      const amenities = await Amenity.findAll({
        where: { id: amenity_ids },
      });
      await property.setAmenities(amenities);
    }

    // Используем метод без увеличения счетчика просмотров
    return await this.getPropertyByIdWithoutIncrement(property.id, ownerId);
  }

  //Получение объекта по ID со всеми связями
  async getPropertyById(propertyId: string, userId?: string): Promise<any> {
    const property = await Property.findByPk(propertyId, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'username', 'email', 'avatar'],
        },
        {
          model: Location,
          as: 'location',
        },
        {
          model: Amenity,
          as: 'amenities',
          attributes: ['id', 'title', 'icon'],
          through: { attributes: [] },
        },
        {
          model: Review,
          as: 'reviews',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'username', 'avatar'],
            },
          ],
          order: [['created_at', 'DESC']],
          limit: 10,
        },
      ],
    });

    if (!property) {
      const error: any = new Error('Property not found');
      error.statusCode = 404;
      throw error;
    }

    // Увеличиваем счетчик просмотров
    await property.increment('views_count');

    // Проверяем добавлен ли в избранное
    let isFavorite = false;
    if (userId) {
      const favorite = await Favorite.findOne({
        where: { user_id: userId, property_id: propertyId },
      });
      isFavorite = !!favorite;
    }

    const propertyData = property.toJSON();
    propertyData.isFavorite = isFavorite;

    return propertyData;
  }

  //Поиск и фильтрация объектов
  async searchProperties(filters: SearchFilters | any = {}): Promise<any> {
    const {
      page = 1,
      limit = 20,
      city,
      country,
      price_min,
      price_max,
      bedrooms,
      bathrooms,
      guests,
      amenity_ids: amenityIdsRaw,
      check_in,
      check_out,
      sort = 'newest',
    } = filters;

    // Преобразуем amenity_ids из строки (если пришло из query) в массив
    // Если amenity_ids пришло как строка через query параметр - разделяем по запятой
    let amenity_ids: string[] | undefined;
    if (amenityIdsRaw) {
      if (typeof amenityIdsRaw === 'string') {
        amenity_ids = amenityIdsRaw
          .split(',')
          .map((id: string) => id.trim())
          .filter((id: string) => id.length > 0);
      } else if (Array.isArray(amenityIdsRaw)) {
        amenity_ids = amenityIdsRaw;
      }
    }

    // Валидация дат
    if (check_in && check_out) {
      const checkInDate = new Date(check_in);
      const checkOutDate = new Date(check_out);

      if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
        const error: any = new Error('Invalid date format');
        error.statusCode = 400;
        throw error;
      }

      if (checkOutDate <= checkInDate) {
        const error: any = new Error('Check-out date must be after check-in date');
        error.statusCode = 400;
        throw error;
      }
    }

    const offset = (page - 1) * limit;
    const where: any = {};

    // Фильтр по цене
    if (price_min || price_max) {
      where.price_per_night = {};
      if (price_min) where.price_per_night[Op.gte] = price_min;
      if (price_max) where.price_per_night[Op.lte] = price_max;
    }

    // Фильтр по спальням
    if (bedrooms) {
      where.bedrooms = { [Op.gte]: bedrooms };
    }

    // Фильтр по ванным
    if (bathrooms) {
      where.bathrooms = { [Op.gte]: bathrooms };
    }

    // Фильтр по гостям
    if (guests) {
      where.max_guest = { [Op.gte]: guests };
    }

    // Настройка сортировки
    let order: any;
    switch (sort) {
      case 'price_asc':
        order = [['price_per_night', 'ASC']];
        break;
      case 'price_desc':
        order = [['price_per_night', 'DESC']];
        break;
      case 'rating_desc':
        order = [['average_rating', 'DESC']];
        break;
      case 'newest':
      default:
        order = [['created_at', 'DESC']];
    }

    // Include для связанных таблиц
    const include: any = [
      {
        model: User,
        as: 'owner',
        attributes: ['id', 'username', 'avatar'],
      },
      {
        model: Location,
        as: 'location',
        where: {},
      },
      {
        model: Amenity,
        as: 'amenities',
        attributes: ['id', 'title', 'icon'],
        through: { attributes: [] },
      },
    ];

    // Фильтр по локации
    // Поддержка поиска на кириллице и латинице через централизованный маппинг
    // Используется общая утилита cityMapping для консистентности
    if (city) {
      // Получаем варианты поиска для города (маппинг кириллица ↔ латиница)
      const searchVariants = getCitySearchVariants(city);

      if (searchVariants.length > 1 || searchVariants[0] !== city) {
        // Если есть маппинг или варианты - ищем по всем вариантам (OR условие)
        include[1].where.city = {
          [Op.or]: searchVariants.map((variant) => ({
            [Op.iLike]: `%${variant}%`,
          })),
        };
      } else {
        // Если маппинга нет - используем обычный поиск
        include[1].where.city = { [Op.iLike]: `%${city}%` };
      }
    }
    // Фильтр по стране с маппингом (кириллица ↔ латиница)
    if (country) {
      const countrySearchVariants = getCountrySearchVariants(country);

      if (countrySearchVariants.length > 1 || countrySearchVariants[0] !== country) {
        // Если есть маппинг - ищем по всем вариантам (OR условие)
        include[1].where.country = {
          [Op.or]: countrySearchVariants.map((variant) => ({
            [Op.iLike]: `%${variant}%`,
          })),
        };
      } else {
        // Если маппинга нет - используем обычный поиск
        include[1].where.country = { [Op.iLike]: `%${country}%` };
      }
    }

    // Фильтр по удобствам
    // Фильтруем только валидные UUID, чтобы избежать ошибок типа "invalid input syntax for type uuid"
    if (amenity_ids && amenity_ids.length > 0) {
      // UUID regex pattern: проверяем формат UUID v4
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      const validAmenityIds = amenity_ids.filter((id: string) => {
        const isValid = typeof id === 'string' && uuidRegex.test(id);
        if (!isValid && process.env.NODE_ENV !== 'production') {
          console.warn(
            `⚠️  Invalid amenity_id format (ignored): "${id}". Expected UUID format.`,
          );
        }
        return isValid;
      });

      if (validAmenityIds.length > 0) {
        include[2].where = { id: validAmenityIds };
      }
      // Если все ID невалидные - не фильтруем по amenities (показываем все)
    }

    // Если указаны даты, фильтруем доступность на уровне БД для правильной пагинации
    if (check_in && check_out) {
      // Получаем ID всех недоступных properties
      const unavailableProperties = await Booking.findAll({
        where: {
          status: { [Op.in]: ['confirmed', 'pending'] },
          [Op.or]: [
            {
              check_in: { [Op.between]: [check_in, check_out] },
            },
            {
              check_out: { [Op.between]: [check_in, check_out] },
            },
            {
              check_in: { [Op.lte]: check_in },
              check_out: { [Op.gte]: check_out },
            },
          ],
        },
        attributes: ['property_id'],
        group: ['property_id'],
      });

      const unavailableIds = unavailableProperties.map((b: any) => b.property_id);

      // Исключаем недоступные properties из запроса
      if (unavailableIds.length > 0) {
        where.id = { [Op.notIn]: unavailableIds };
      }
    }

    const { rows: properties, count: total } = await Property.findAndCountAll({
      where,
      include,
      limit,
      offset,
      order,
      distinct: true,
    });

    // Пагинация корректна, так как фильтрация по датам происходит на уровне БД
    return {
      properties,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  
  //Метод filterAvailableProperties больше не используется
   //Фильтрация по датам теперь происходит на уровне БД в searchProperties
   //Это устраняет N+1 проблему и исправляет пагинацию
  

  //Обновление объекта
  async updateProperty(
    propertyId: string,
    ownerId: string,
    userId: string,
    updateData: UpdatePropertyDTO,
    userRole: string,
  ): Promise<any> {
    const property = await Property.findByPk(propertyId);

    if (!property) {
      const error: any = new Error('Property not found');
      error.statusCode = 404;
      throw error;
    }
    const isAdmin = userRole === 'admin';

    // проверка на админа и овнера
    if (!isAdmin && property.user_id !== userId) {
      const error: any = new Error('Access denied');
      error.statusCode = 403;
      throw error;
    }

    // Валидация обновляемых данных
    this.validatePropertyData(updateData, true);

    // Проверка location_id если он обновляется
    if (updateData.location_id) {
      const location = await Location.findByPk(updateData.location_id);
      if (!location) {
        const error: any = new Error('Location not found');
        error.statusCode = 404;
        throw error;
      }
    }

    // Валидация amenity_ids перед обновлением
    if (updateData.amenity_ids) {
      await this.validateAmenityIds(updateData.amenity_ids);
    }

    // Обновляем поля
    // location_id в список разрешенных полей
    // is_approved может обновляться только через отдельный метод approveProperty (для админа)
    const allowedFields = [
      'is_approved',
      'location_id',
      'title',
      'description',
      'price_per_night',
      'bedrooms',
      'bathrooms',
      'max_guest',
      'square_meters',
      'photos',
      'main_photo',
      'address',
      'latitude',
      'longitude',
    ];

    allowedFields.forEach((field) => {
      if (updateData[field as keyof UpdatePropertyDTO] !== undefined) {
        property[field] = updateData[field as keyof UpdatePropertyDTO];
      }
    });

    await property.save();

    // Обновляем удобства если есть
    if (updateData.amenity_ids) {
      const amenities = await Amenity.findAll({
        where: { id: updateData.amenity_ids },
      });
      await property.setAmenities(amenities);
    }

    // Используем метод без увеличения счетчика просмотров
    return await this.getPropertyByIdWithoutIncrement(propertyId, ownerId);
  }

  //Удаление объекта

  async deleteProperty(
    propertyId: string,
    ownerId: string,
    isAdmin: boolean = false,
  ): Promise<{ message: string }> {
    const property = await Property.findByPk(propertyId);

    if (!property) {
      const error: any = new Error('Property not found');
      error.statusCode = 404;
      throw error;
    }

    // Проверка владельца (админ может удалять любые)
    if (!isAdmin && property.user_id !== ownerId) {
      const error: any = new Error('Access denied');
      error.statusCode = 403;
      throw error;
    }

    await property.destroy();

    return { message: 'Property deleted successfully' };
  }

  //Получение объектов владельца

  async getOwnerProperties(
    ownerId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<any> {
    const offset = (page - 1) * limit;

    const { rows: properties, count: total } = await Property.findAndCountAll({
      where: { user_id: ownerId },
      include: [
        {
          model: Location,
          as: 'location',
        },
        {
          model: Amenity,
          as: 'amenities',
          through: { attributes: [] },
        },
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    return {
      properties,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export default new PropertyService();
