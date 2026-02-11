import propertyDataService from './propertyDataService';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

class SimpleAiService {
  /**
   * Генерирует умный ответ на основе данных из PostgreSQL БД
   * Всегда работает с актуальными данными из базы данных
   */
  async generateResponse(
    userMessage: string,
    _history: ChatMessage[] = []
  ): Promise<string> {
    console.log('💬 Генерация ответа на основе данных из БД...');
    return await this.getIntelligentResponse(userMessage);
  }

  /**
   * Умный анализ данных из БД и генерация ответа
   */
  private async getIntelligentResponse(userMessage: string): Promise<string> {
    const lowerMsg = userMessage.toLowerCase().trim();

    // Получаем все объекты из БД
    const allPropertiesRaw = await propertyDataService.getAllProperties();
    const properties = propertyDataService.formatPropertiesForAI(allPropertiesRaw);

    if (properties.length === 0) {
      return `🏠 **Добро пожаловать в Veranda!**

К сожалению, в базе данных пока нет объектов недвижимости.

Пожалуйста, добавьте объекты через админ-панель.`;
    }

    // Общая статистика
    if (lowerMsg.includes('статистик') || lowerMsg.includes('общ') || lowerMsg.includes('всего')) {
      return this.generateStatistics(properties);
    }

    // Поиск по конкретному городу/стране
    const cityMatch = this.extractCityFromMessage(userMessage);
    if (cityMatch) {
      const cityProperties = await propertyDataService.searchByLocation(cityMatch);
      if (cityProperties.length === 0) {
        return `Домиков нет в данной локации`;
      }
      return this.generateCityResponse(cityProperties, cityMatch);
    }

    // Поиск по регионам (Европа, Азия, Америка)
    if (lowerMsg.includes('европ') || lowerMsg.includes('азия') || lowerMsg.includes('америк')) {
      return this.generateRegionResponse(properties, lowerMsg);
    }

    // Поиск по удобствам
    const amenityMatch = this.extractAmenityFromMessage(userMessage);
    if (amenityMatch) {
      const amenityProperties = await propertyDataService.searchByAmenities([amenityMatch]);
      if (amenityProperties.length === 0) {
        return `К сожалению, не нашел объектов с удобством "${amenityMatch}". Попробуйте другой запрос!`;
      }
      return this.generateAmenitiesResponse(amenityProperties, amenityMatch);
    }

    // Поиск по цене
    if (lowerMsg.includes('дорог') || lowerMsg.includes('дешев') || lowerMsg.includes('цен')) {
      return this.generatePriceResponse(properties, lowerMsg);
    }

    // Поиск по типу (вилла, апартаменты и т.д.)
    if (lowerMsg.includes('вилл') || lowerMsg.includes('апартамент') || lowerMsg.includes('дом') || lowerMsg.includes('лофт')) {
      return this.generateTypeResponse(properties, lowerMsg);
    }

    // Поиск по рейтингу
    if (lowerMsg.includes('рейтинг') || lowerMsg.includes('отзыв') || lowerMsg.includes('лучш')) {
      return this.generateRatingResponse(properties);
    }

    // Поиск по количеству гостей/спален
    if (lowerMsg.includes('спальн') || lowerMsg.includes('гост') || lowerMsg.includes('человек')) {
      return this.generateCapacityResponse(properties, lowerMsg);
    }

    // Поиск по особым характеристикам (у моря, в горах)
    if (lowerMsg.includes('у моря') || lowerMsg.includes('на берегу') || lowerMsg.includes('beach') || lowerMsg.includes('океан') || lowerMsg.includes('пляж')) {
      return this.generateBeachResponse(properties);
    }

    if (lowerMsg.includes('в горах') || lowerMsg.includes('mountain') || lowerMsg.includes('горн')) {
      return this.generateMountainResponse(properties);
    }

    // Дефолтный ответ с общей информацией
    const minPrice = Math.min(...properties.map(p => p.price || 0));
    const maxPrice = Math.max(...properties.map(p => p.price || 0));

    return `🏠 **Добро пожаловать в Veranda!**

На нашей платформе ${properties.length} объектов недвижимости по всему миру.

Я могу помочь найти:
📍 Объекты по городам и странам (например: Алматы, Москва, Париж)
💰 Варианты по цене (от ${minPrice.toLocaleString()} до ${maxPrice.toLocaleString()} руб/ночь)
🏊 Недвижимость с удобствами (бассейн, Wi-Fi, парковка и другие)
⭐ Лучшие объекты по рейтингу
👥 Варианты для разного количества гостей

Задайте мне вопрос, например:
• "Алматы" - покажу объекты в Алматы
• "Покажи виллы с бассейном"
• "Какие объекты в Европе?"
• "Самая дорогая недвижимость"`;
  }

  /**
   * Извлекает название города из сообщения
   */
  private extractCityFromMessage(message: string): string | null {
    const lowerMsg = message.toLowerCase();
    
    // Список городов для распознавания (можно расширить)
    const cities = [
      // Казахстан
      'алматы', 'алмата', 'астана', 'нур-султан', 'шымкент', 'караганда',
      // Россия
      'москва', 'москве', 'санкт-петербург', 'спб', 'питер', 'петербург', 'сочи', 'казань',
      'нижний новгород', 'нижний', 'челябинск', 'самара', 'омск', 'ростов-на-дону', 'ростов',
      'уфа', 'красноярск', 'воронеж', 'пермь', 'волгоград', 'новосибирск', 'екатеринбург',
      'иркутск', 'калининград', 'мурманск', 'архангельск',
      // Европа
      'париж', 'paris', 'лондон', 'london', 'берлин', 'berlin', 'мадрид', 'madrid',
      'барселона', 'barcelona', 'амстердам', 'amsterdam', 'прага', 'prague', 'вена', 'vienna',
      'рим', 'rome', 'милан', 'milan', 'венеция', 'venice', 'лиссабон', 'lisbon',
      // Азия
      'токио', 'tokyo', 'пекин', 'beijing', 'шанхай', 'shanghai', 'сингапур', 'singapore',
      'бангкок', 'bangkok', 'дубай', 'dubai', 'пхукет', 'phuket', 'бали', 'bali',
      // США
      'нью-йорк', 'new york', 'лос-анджелес', 'los angeles', 'майами', 'miami',
      'сан-франциско', 'san francisco', 'лас-вегас', 'las vegas',
    ];

    for (const city of cities) {
      if (lowerMsg.includes(city)) {
        // Возвращаем с первой заглавной буквой
        return city.charAt(0).toUpperCase() + city.slice(1);
      }
    }

    return null;
  }

  /**
   * Извлекает название удобства из сообщения
   */
  private extractAmenityFromMessage(message: string): string | null {
    const lowerMsg = message.toLowerCase();

    // Маппинг ключевых слов к названиям удобств в БД (согласно seeders)
    const amenityKeywords: Record<string, string> = {
      // Бассейн
      'бассейн': 'Бассейн',
      'pool': 'Бассейн',
      // Wi-Fi
      'wi-fi': 'Wi-Fi',
      'wifi': 'Wi-Fi',
      'вайфай': 'Wi-Fi',
      'вай-фай': 'Wi-Fi',
      'бесплатный wifi': 'Wi-Fi',
      'бесплатный wi-fi': 'Wi-Fi',
      'интернет': 'Wi-Fi',
      // Парковка
      'парковк': 'Парковка',
      'parking': 'Парковка',
      'автостоянк': 'Парковка',
      // Кухня
      'кухня': 'Кухня',
      'kitchen': 'Кухня',
      // Мангал
      'мангал': 'Мангал',
      'bbq': 'Мангал',
      'барбекю': 'Мангал',
      'гриль': 'Мангал',
    };

    // Проверяем ключевые слова в порядке приоритета (сначала более специфичные)
    const sortedKeywords = Object.entries(amenityKeywords).sort((a, b) => b[0].length - a[0].length);
    
    for (const [keyword, amenityName] of sortedKeywords) {
      if (lowerMsg.includes(keyword)) {
        return amenityName;
      }
    }

    return null;
  }

  /**
   * Генерирует статистику
   */
  private generateStatistics(properties: any[]): string {
    const totalProperties = properties.length;
    const avgPrice = Math.round(properties.reduce((sum, p) => sum + (p.price || 0), 0) / totalProperties);
    const minPrice = Math.min(...properties.map(p => p.price || 0));
    const maxPrice = Math.max(...properties.map(p => p.price || 0));
    
    const propertiesWithRating = properties.filter(p => p.rating);
    const avgRating = propertiesWithRating.length > 0
      ? (propertiesWithRating.reduce((sum, p) => sum + (p.rating || 0), 0) / propertiesWithRating.length).toFixed(1)
      : '0';

    return `📊 **Общая статистика платформы Veranda:**

🏠 Всего объектов: ${totalProperties}
💰 Средняя цена: ${avgPrice.toLocaleString()} руб/ночь
📉 Минимальная цена: ${minPrice.toLocaleString()} руб/ночь
📈 Максимальная цена: ${maxPrice.toLocaleString()} руб/ночь
⭐ Средний рейтинг: ${avgRating}/5.0

🌍 География: объекты представлены по всему миру - от Европы и Азии до Америки и Африки!

💡 Рекомендация: большинство объектов имеют рейтинг выше 4.0, что говорит о высоком качестве сервиса.`;
  }

  /**
   * Ответ по конкретному городу
   */
  private generateCityResponse(properties: any[], city: string): string {
    let response = `📍 **Объекты в ${city}:**\n\nНашел ${properties.length} вариантов:\n\n`;

    properties.slice(0, 10).forEach((p, i) => {
      // Извлекаем город из location (например: "Алматы, Казахстан" -> "Алматы")
      const cityName = p.location?.split(',')[0]?.trim() || city;

      response += `${i + 1}. **${p.title}**\n`;
      response += `   📍 ${p.location}\n`;
      response += `   💰 ${p.price?.toLocaleString()} руб/ночь`;
      if (p.rating) response += ` | ⭐ ${p.rating}/5.0`;
      if (p.bedrooms) response += ` | 🛏 ${p.bedrooms} спален`;
      if (p.amenities && p.amenities !== 'Не указано') response += `\n   ✨ ${p.amenities}`;
      response += `\n   🗺️ [Показать на карте](/search?city=${encodeURIComponent(cityName)}&highlight=${p.id})\n\n`;
    });

    if (properties.length > 10) {
      response += `\n...и еще ${properties.length - 10} объектов! Используйте фильтры на странице поиска для более точного поиска.`;
    }

    return response;
  }

  /**
   * Ответ по региону (Европа, Азия, Америка)
   */
  private generateRegionResponse(properties: any[], query: string): string {
    let region = '';
    let countries: string[] = [];

    if (query.includes('европ')) {
      region = 'Европе';
      countries = ['France', 'Italy', 'Spain', 'UK', 'United Kingdom', 'Germany', 'Greece', 'Portugal', 'Czech', 'Austria', 'Poland', 'Belgium', 'Turkey', 'Netherlands', 'Denmark', 'Sweden', 'Norway', 'Iceland', 'Finland', 'Switzerland', 'Франция', 'Италия', 'Испания', 'Германия', 'Греция', 'Португалия', 'Чехия', 'Австрия', 'Польша', 'Бельгия', 'Турция', 'Нидерланды', 'Дания', 'Швеция', 'Норвегия', 'Исландия', 'Финляндия', 'Швейцария'];
    } else if (query.includes('азия')) {
      region = 'Азии';
      countries = ['Thailand', 'Japan', 'Indonesia', 'India', 'Korea', 'Vietnam', 'Cambodia', 'Philippines', 'Maldives', 'China', 'Nepal', 'Таиланд', 'Япония', 'Индонезия', 'Индия', 'Корея', 'Вьетнам', 'Камбоджа', 'Филиппины', 'Мальдивы', 'Китай', 'Непал'];
    } else if (query.includes('америк')) {
      region = 'Америке';
      countries = ['USA', 'United States', 'Brazil', 'Canada', 'Mexico', 'Chile', 'Argentina', 'Peru', 'Colombia', 'США', 'Бразилия', 'Канада', 'Мексика', 'Чили', 'Аргентина', 'Перу', 'Колумбия'];
    }

    const filtered = properties.filter(p => {
      if (!p.location) return false;
      return countries.some(country => 
        p.location.toLowerCase().includes(country.toLowerCase())
      );
    });

    if (filtered.length === 0) {
      return `К сожалению, не нашел объектов в ${region}. Попробуйте другой запрос!`;
    }

    let response = `🌍 **Объекты недвижимости в ${region}:**\n\nНашел ${filtered.length} вариантов:\n\n`;

    filtered.slice(0, 10).forEach((p, i) => {
      const cityName = p.location?.split(',')[0]?.trim() || '';

      response += `${i + 1}. **${p.title}**\n`;
      response += `   📍 ${p.location}\n`;
      response += `   💰 ${p.price?.toLocaleString()} руб/ночь`;
      if (p.rating) response += ` | ⭐ ${p.rating}/5.0`;
      response += `\n   🗺️ [Показать на карте](/search?city=${encodeURIComponent(cityName)}&highlight=${p.id})\n\n`;
    });

    if (filtered.length > 10) {
      response += `\n...и еще ${filtered.length - 10} объектов!`;
    }

    return response;
  }

  /**
   * Ответ по цене
   */
  private generatePriceResponse(properties: any[], query: string): string {
    let sorted;
    let title;

    if (query.includes('дорог')) {
      sorted = [...properties].sort((a, b) => (b.price || 0) - (a.price || 0));
      title = 'Самые дорогие объекты';
    } else if (query.includes('дешев')) {
      sorted = [...properties].sort((a, b) => (a.price || 0) - (b.price || 0));
      title = 'Самые доступные объекты';
    } else {
      const avgPrice = properties.reduce((sum, p) => sum + (p.price || 0), 0) / properties.length;
      const minPrice = Math.min(...properties.map(p => p.price || 0));
      const maxPrice = Math.max(...properties.map(p => p.price || 0));
      return `💰 **Ценовая статистика:**

Средняя цена: ${Math.round(avgPrice).toLocaleString()} руб/ночь
Минимум: ${minPrice.toLocaleString()} руб/ночь
Максимум: ${maxPrice.toLocaleString()} руб/ночь

Используйте фильтры на странице поиска для поиска объектов в нужном ценовом диапазоне!`;
    }

    let response = `💰 **${title}:**\n\n`;

    sorted.slice(0, 10).forEach((p, i) => {
      const cityName = p.location?.split(',')[0]?.trim() || '';

      response += `${i + 1}. **${p.title}** - ${p.price?.toLocaleString()} руб/ночь\n`;
      response += `   📍 ${p.location}`;
      if (p.rating) response += ` | ⭐ ${p.rating}/5.0`;
      response += `\n   🗺️ [Показать на карте](/search?city=${encodeURIComponent(cityName)}&highlight=${p.id})\n\n`;
    });

    return response;
  }

  /**
   * Ответ по удобствам
   */
  private generateAmenitiesResponse(properties: any[], amenity: string): string {
    let response = `🏊 **Объекты с удобством "${amenity}":**\n\nНашел ${properties.length} вариантов:\n\n`;

    properties.slice(0, 10).forEach((p, i) => {
      const cityName = p.location?.split(',')[0]?.trim() || '';

      response += `${i + 1}. **${p.title}**\n`;
      response += `   📍 ${p.location}\n`;
      response += `   💰 ${p.price?.toLocaleString()} руб/ночь`;
      if (p.rating) response += ` | ⭐ ${p.rating}/5.0`;
      if (p.amenities && p.amenities !== 'Не указано') response += `\n   ✨ ${p.amenities}`;
      response += `\n   🗺️ [Показать на карте](/search?city=${encodeURIComponent(cityName)}&highlight=${p.id})\n\n`;
    });

    if (properties.length > 10) {
      response += `\n...и еще ${properties.length - 10} объектов!`;
    }

    return response;
  }

  /**
   * Ответ по типу недвижимости
   */
  private generateTypeResponse(properties: any[], query: string): string {
    let type = '';
    let typeDisplay = '';

    if (query.includes('вилл')) {
      type = 'вилл';
      typeDisplay = 'Виллы';
    } else if (query.includes('апартамент')) {
      type = 'апартамент';
      typeDisplay = 'Апартаменты';
    } else if (query.includes('дом')) {
      type = 'дом';
      typeDisplay = 'Дома';
    } else if (query.includes('лофт')) {
      type = 'лофт';
      typeDisplay = 'Лофты';
    }

    const filtered = properties.filter(p =>
      p.title && p.title.toLowerCase().includes(type.toLowerCase())
    );

    if (filtered.length === 0) {
      return `К сожалению, не нашел ${typeDisplay.toLowerCase()}. Попробуйте другой запрос!`;
    }

    let response = `🏠 **${typeDisplay}:**\n\nНашел ${filtered.length} вариантов:\n\n`;

    filtered.slice(0, 10).forEach((p, i) => {
      const cityName = p.location?.split(',')[0]?.trim() || '';

      response += `${i + 1}. **${p.title}**\n`;
      response += `   📍 ${p.location}\n`;
      response += `   💰 ${p.price?.toLocaleString()} руб/ночь`;
      if (p.rating) response += ` | ⭐ ${p.rating}/5.0`;
      response += `\n   🗺️ [Показать на карте](/search?city=${encodeURIComponent(cityName)}&highlight=${p.id})\n\n`;
    });

    return response;
  }

  /**
   * Ответ по рейтингу
   */
  private generateRatingResponse(properties: any[]): string {
    const sorted = [...properties]
      .filter(p => p.rating)
      .sort((a, b) => (b.rating || 0) - (a.rating || 0));

    if (sorted.length === 0) {
      return `⭐ Пока нет объектов с рейтингом. Рейтинг появляется после получения отзывов от гостей.`;
    }

    let response = `⭐ **Объекты с лучшим рейтингом:**\n\n`;

    sorted.slice(0, 10).forEach((p, i) => {
      const cityName = p.location?.split(',')[0]?.trim() || '';

      response += `${i + 1}. **${p.title}** - ⭐ ${p.rating}/5.0\n`;
      response += `   📍 ${p.location}\n`;
      response += `   💰 ${p.price?.toLocaleString()} руб/ночь`;
      if (p.reviewsCount) response += ` | 💬 ${p.reviewsCount} отзывов`;
      response += `\n   🗺️ [Показать на карте](/search?city=${encodeURIComponent(cityName)}&highlight=${p.id})\n\n`;
    });

    return response;
  }

  /**
   * Ответ по вместимости
   */
  private generateCapacityResponse(properties: any[], query: string): string {
    const match = query.match(/(\d+)/);
    const requestedGuests = match ? parseInt(match[1]) : null;

    if (requestedGuests) {
      const filtered = properties.filter(p => (p.maxGuests || 0) >= requestedGuests);

      if (filtered.length === 0) {
        return `👥 К сожалению, не нашел объектов для ${requestedGuests}+ гостей. Попробуйте указать меньшее количество гостей.`;
      }

      let response = `👥 **Объекты для ${requestedGuests}+ гостей:**\n\nНашел ${filtered.length} вариантов:\n\n`;

      filtered.slice(0, 10).forEach((p, i) => {
        const cityName = p.location?.split(',')[0]?.trim() || '';

        response += `${i + 1}. **${p.title}**\n`;
        response += `   👥 До ${p.maxGuests} гостей | 🛏 ${p.bedrooms || '?'} спален\n`;
        response += `   📍 ${p.location} | 💰 ${p.price?.toLocaleString()} руб/ночь\n`;
        response += `   🗺️ [Показать на карте](/search?city=${encodeURIComponent(cityName)}&highlight=${p.id})\n\n`;
      });

      return response;
    }

    return `👥 Укажите количество гостей, например: "объекты для 6 человек"`;
  }

  /**
   * Ответ по объектам у моря/на берегу
   */
  private generateBeachResponse(properties: any[]): string {
    const beachKeywords = ['beach', 'ocean', 'sea', 'coastal', 'берег', 'океан', 'море', 'пляж'];
    const filtered = properties.filter(p => {
      const searchText = `${p.title || ''} ${p.description || ''} ${p.location || ''}`.toLowerCase();
      return beachKeywords.some(keyword => searchText.includes(keyword));
    });

    if (filtered.length === 0) {
      return `К сожалению, не нашел объектов у моря. Попробуйте другой запрос!`;
    }

    let response = `🏖️ **Объекты у моря:**\n\nНашел ${filtered.length} вариантов:\n\n`;

    filtered.slice(0, 10).forEach((p, i) => {
      const cityName = p.location?.split(',')[0]?.trim() || '';

      response += `${i + 1}. **${p.title}**\n`;
      response += `   📍 ${p.location}\n`;
      response += `   💰 ${p.price?.toLocaleString()} руб/ночь`;
      if (p.rating) response += ` | ⭐ ${p.rating}/5.0`;
      response += `\n   🗺️ [Показать на карте](/search?city=${encodeURIComponent(cityName)}&highlight=${p.id})\n\n`;
    });

    if (filtered.length > 10) {
      response += `\n...и еще ${filtered.length - 10} объектов!`;
    }

    return response;
  }

  /**
   * Ответ по объектам в горах
   */
  private generateMountainResponse(properties: any[]): string {
    const mountainKeywords = ['mountain', 'alpine', 'ski', 'chalet', 'горы', 'горн', 'лыжн', 'шале'];
    const filtered = properties.filter(p => {
      const searchText = `${p.title || ''} ${p.description || ''} ${p.location || ''}`.toLowerCase();
      return mountainKeywords.some(keyword => searchText.includes(keyword));
    });

    if (filtered.length === 0) {
      return `К сожалению, не нашел объектов в горах. Попробуйте другой запрос!`;
    }

    let response = `🏔️ **Объекты в горах:**\n\nНашел ${filtered.length} вариантов:\n\n`;

    filtered.slice(0, 10).forEach((p, i) => {
      const cityName = p.location?.split(',')[0]?.trim() || '';

      response += `${i + 1}. **${p.title}**\n`;
      response += `   📍 ${p.location}\n`;
      response += `   💰 ${p.price?.toLocaleString()} руб/ночь`;
      if (p.rating) response += ` | ⭐ ${p.rating}/5.0`;
      response += `\n   🗺️ [Показать на карте](/search?city=${encodeURIComponent(cityName)}&highlight=${p.id})\n\n`;
    });

    if (filtered.length > 10) {
      response += `\n...и еще ${filtered.length - 10} объектов!`;
    }

    return response;
  }
}

export default new SimpleAiService();
