// Исправлен путь к модели Location - убраны лишние "../"
import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { getCitySearchVariants, getCountrySearchVariants } from '../utils/cityMapping';
import formatResponse from '../utils/formatResponse';
// FIX: Используем .default для правильного импорта default экспорта из db/models/index.ts
const db = require('../db/models').default;
const { Location } = db;

export class LocationController {
  // GET /api/locations - Список уникальных городов
async getCities(_req: Request, res: Response): Promise<void> {
  try {
    const locations = await Location.findAll({
      order: [['city', 'ASC']]
    });
    
    res.json(locations);
  } catch (error) {
    console.error('Ошибка при получении информации о городах:', error);
    res.status(500).json({ error: 'Не удалось получить города' });
  }
}

  /**
   * GET /api/locations/search?q=алмат&limit=5
   * Поиск локаций для автодополнения
   * 
   * Функциональность:
   * - Поиск по городу и стране (case-insensitive)
   * - Поддержка кириллицы и латиницы
   * - Простой fuzzy search (поиск по началу слова)
   * - Маппинг популярных городов (кириллица ↔ латиница)
   * - Возвращает топ-N совпадений
   */
  async searchLocations(req: Request, res: Response): Promise<void> {
    try {
      const query = (req.query.q as string)?.trim() || '';
      const limit = Math.min(parseInt(req.query.limit as string) || 5, 10); // Максимум 10

      if (!query || query.length < 2) {
        res.json({ suggestions: [] });
        return;
      }

      // Получаем варианты поиска для города (маппинг кириллица ↔ латиница)
      const citySearchVariants = getCitySearchVariants(query);
      // Получаем варианты поиска для страны (маппинг кириллица ↔ латиница)
      const countrySearchVariants = getCountrySearchVariants(query);

      // Поиск по всем вариантам (OR условие)
      // Ищем и по городу, и по стране с учетом маппинга
      const orConditions: any[] = [];

      // Добавляем условия поиска по городу
      // FIX: Правильный синтаксис Sequelize - каждый вариант должен быть отдельным условием
      citySearchVariants.forEach(variant => {
        orConditions.push({
          city: { [Op.iLike]: `%${variant}%` }
        });
      });

      // Добавляем условия поиска по стране
      // FIX: Правильный синтаксис Sequelize - каждый вариант должен быть отдельным условием
      countrySearchVariants.forEach(variant => {
        orConditions.push({
          country: { [Op.iLike]: `%${variant}%` }
        });
      });

      // Убираем дубликаты (если один и тот же вариант есть и для города, и для страны)
      const uniqueConditions = orConditions.filter((condition, index, self) => {
        const key = JSON.stringify(condition);
        return index === self.findIndex(c => JSON.stringify(c) === key);
      });

      // FIX: Если нет условий - возвращаем пустой результат
      if (uniqueConditions.length === 0) {
        res.json({ suggestions: [] });
        return;
      }

      const whereCondition = {
        [Op.or]: uniqueConditions
      };

      const locations = await Location.findAll({
        where: whereCondition,
        order: [
          // Приоритет: точное совпадение в начале города
          ['city', 'ASC']
        ],
        limit,
        attributes: ['id', 'city', 'country', 'latitude', 'longitude']
      });

      // Форматируем результат для автодополнения
      const suggestions = locations.map((loc: any) => {
        const location = loc.toJSON ? loc.toJSON() : loc;
        return {
          city: location.city,
          country: location.country,
          display: `${location.city}, ${location.country}`, // Формат для отображения
          value: location.city, // Значение для подстановки
          locationId: location.id,
          latitude: location.latitude || null,
          longitude: location.longitude || null
        };
      });

      // Удаляем дубликаты (если один город найден по разным вариантам)
      const uniqueSuggestions = suggestions.filter((item: { city: string; country: string; display: string; value: string; locationId: string }, index: number, self: Array<{ city: string; country: string; display: string; value: string; locationId: string }>) =>
        index === self.findIndex((t: { city: string; country: string }) => t.city === item.city && t.country === item.country)
      );

      res.json({ suggestions: uniqueSuggestions.slice(0, limit) });
    } catch (error: any) {
      // FIX: Улучшенное логирование ошибок для отладки
      console.error('Ошибка при поиске локаций:', error);
      console.error('Стек ошибки:', error.stack);
      console.error('Детали ошибки:', {
        message: error.message,
        name: error.name,
        query: req.query.q
      });
      
      // Возвращаем более информативное сообщение об ошибке
      res.status(500).json({ 
        error: 'Не удалось выполнить поиск локаций',
        message: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // GET /api/locations/:id - Детали конкретной локации
  async getLocation(req: Request, res: Response): Promise<void> {
    console.log(req.params);
    
    try {
      const { id } = req.params;
      const location = await Location.findByPk(id);
      
      if (!location) {
        res.status(404).json({ error: 'Локация не найдена' });
        return;
      }
      
      res.json(location);
    } catch (error) {
      console.error('Ошибка при получении местоположения:', error);
      res.status(500).json({ error: 'Не удалось получить локацию' });
    }
  }

  // GET /api/locations/property/:propertyId - Локация по property_id
  async getLocationByProperty(req: Request, res: Response): Promise<void> {
  try {
    const { propertyId } = req.params;
    const location = await Location.findOne({
      include: [{
        model: db.Property,
        as: 'properties',
        where: { id: propertyId }
      }]
    });
    
    if (!location) {
      res.status(404).json({ error: 'Location not found' });
      return;
    }
    
    res.json(location);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch location' });
  }
}

  // POST /api/locations - Создать локацию
  async createLocation(req: Request, res: Response): Promise<void> {
  try {
    const { country, city, address, latitude, longitude } = req.body;
    
    if (!country || !city) {
      res.status(400).json({ error: 'Country and city обязательны' });
      return;
    }

    // Проверка дубликата города
    const existingLocation = await Location.findOne({
      where: { city, country }
    });
    
    if (existingLocation) {
      // Возвращаем существующий ID в data, чтобы клиент мог его использовать
      res.status(200).json(formatResponse(200, 'Локация уже существует', {
        id: existingLocation.id,
        existingId: existingLocation.id
      }));
      return;
    }

    const location = await Location.create({
      country,
      city,
      address,
      latitude,
      longitude
    });
    
    res.status(201).json(formatResponse(201, 'Локация успешно создана', {
      id: location.id,
      ...location.toJSON()
    }));
  } catch (error) {
    console.error('Ошибка:', error);
    res.status(400).json({ error: 'Не удалось создать локацию' });
  }
}

  // PUT /api/locations/:id - Обновить локацию
  async updateLocation(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { city, address, latitude, longitude } = req.body;
      
      const [updated] = await Location.update(
        { city, address, latitude, longitude },
        { where: { id } }
      );
      
      if (!updated) {
        res.status(404).json({ error: 'Локация не найдена' });
        return;
      }
      
      const location = await Location.findByPk(id);
      res.json(location);
    } catch (error) {
      console.error('Ошибка при обновлении локации:', error);
      res.status(400).json({ error: 'Не удалось обновить локацию' });
    }
  }

  // DELETE /api/locations/:id - Удалить локацию
  async deleteLocation(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await Location.destroy({ where: { id } });
      
      if (!deleted) {
        res.status(404).json({ error: 'Локация не найдена' });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error('Ошибка при удалении локации:', error);
      res.status(500).json({ error: 'Не удалось удалить локацию' });
    }
  }
}

export default new LocationController();