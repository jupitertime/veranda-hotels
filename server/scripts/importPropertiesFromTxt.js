const { Sequelize, DataTypes } = require('sequelize');
const fs = require('fs');
const path = require('path');

// Подключение к базе данных
const db = new Sequelize('postgres://postgres:123@localhost:5432/AIRBNB', {
  logging: false
});

// Определяем модели
const Location = db.define('Location', {
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  country: DataTypes.STRING,
  city: DataTypes.STRING,
  address: DataTypes.STRING,
  latitude: DataTypes.DECIMAL(10, 8),
  longitude: DataTypes.DECIMAL(11, 8),
}, { tableName: 'locations', timestamps: false });

const Property = db.define('Property', {
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  user_id: DataTypes.UUID,
  title: DataTypes.STRING,
  description: DataTypes.TEXT,
  price_per_night: DataTypes.DECIMAL(10, 2),
  bedrooms: DataTypes.INTEGER,
  bathrooms: DataTypes.INTEGER,
  max_guest: DataTypes.INTEGER,
  square_meters: DataTypes.INTEGER,
  location_id: DataTypes.UUID,
  views_count: DataTypes.INTEGER,
  bookings_count: DataTypes.INTEGER,
  average_rating: DataTypes.DECIMAL(3, 2),
  reviews_count: DataTypes.INTEGER,
  address: DataTypes.STRING,
}, { tableName: 'properties', timestamps: true, underscored: true });

Property.belongsTo(Location, { foreignKey: 'location_id' });

// Функция парсинга TXT файла
function parseTxtFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const properties = [];

  const objectBlocks = content.split('--- Объект №');

  for (let i = 1; i < objectBlocks.length; i++) {
    const block = objectBlocks[i];
    const lines = block.split('\n');

    const property = {};

    for (const line of lines) {
      if (line.includes('ID:')) {
        property.id = line.split('ID:')[1].trim();
      } else if (line.includes('Название:')) {
        property.title = line.split('Название:')[1].trim();
      } else if (line.includes('Описание:')) {
        const desc = line.split('Описание:')[1].trim();
        property.description = desc === 'Нет описания' ? null : desc;
      } else if (line.includes('Цена за ночь:')) {
        property.price_per_night = parseFloat(line.split('Цена за ночь:')[1].replace('руб', '').trim());
      } else if (line.includes('Спальни:')) {
        const match = line.match(/Спальни:\s*(\d+),\s*Ванные:\s*(\d+)/);
        if (match) {
          property.bedrooms = parseInt(match[1]);
          property.bathrooms = parseInt(match[2]);
        }
      } else if (line.includes('Максимум гостей:')) {
        property.max_guest = parseInt(line.split('Максимум гостей:')[1].trim());
      } else if (line.includes('Площадь:')) {
        const area = line.split('Площадь:')[1].replace('м²', '').trim();
        property.square_meters = area === 'Не указана' ? null : parseInt(area);
      } else if (line.includes('Адрес:')) {
        const addr = line.split('Адрес:')[1].trim();
        property.address = addr === 'Не указан' ? null : addr;
      } else if (line.includes('Локация:')) {
        const location = line.split('Локация:')[1].trim();
        const parts = location.split(',').map(s => s.trim());
        if (parts.length >= 2) {
          property.city = parts[0];
          property.country = parts[1];
        } else if (parts.length === 1) {
          // Если только один элемент, используем его как и город, и страну
          property.city = parts[0];
          property.country = parts[0];
        }
      } else if (line.includes('Просмотры:')) {
        const match = line.match(/Просмотры:\s*(\d+),\s*Бронирования:\s*(\d+)/);
        if (match) {
          property.views_count = parseInt(match[1]);
          property.bookings_count = parseInt(match[2]);
        }
      } else if (line.includes('Рейтинг:')) {
        const match = line.match(/Рейтинг:\s*([\d.]+)\s*\((\d+)\s*отзывов\)/);
        if (match) {
          property.average_rating = parseFloat(match[1]);
          property.reviews_count = parseInt(match[2]);
        }
      }
    }

    if (property.id && property.title) {
      properties.push(property);
    }
  }

  return properties;
}

// Точные координаты для всех городов из базы данных
const cityCoordinates = {
  // США
  'Miami': { lat: 25.7907, lng: -80.1300 },

  // Европа
  'Amsterdam': { lat: 52.3676, lng: 4.9041 },
  'Barcelona': { lat: 41.3851, lng: 2.1734 },
  'Berlin': { lat: 52.5200, lng: 13.4050 },
  'Brussels': { lat: 50.8503, lng: 4.3517 },
  'Copenhagen': { lat: 55.6761, lng: 12.5683 },
  'Krakow': { lat: 50.0647, lng: 19.9450 },
  'Lapland': { lat: 68.5391, lng: 27.4208 },  // Rovaniemi, Finland
  'Lisbon': { lat: 38.7223, lng: -9.1393 },
  'Lofoten': { lat: 68.1546, lng: 13.6102 },  // Norway
  'London': { lat: 51.5074, lng: -0.1278 },
  'Paris': { lat: 48.8566, lng: 2.3522 },
  'Prague': { lat: 50.0755, lng: 14.4378 },
  'Reykjavik': { lat: 64.1466, lng: -21.9426 },
  'Rome': { lat: 41.9028, lng: 12.4964 },
  'Santorini': { lat: 36.3932, lng: 25.4615 },
  'Stockholm': { lat: 59.3293, lng: 18.0686 },
  'Tuscany': { lat: 43.7711, lng: 11.2486 },  // Florence area
  'Vienna': { lat: 48.2082, lng: 16.3738 },
  'Zermatt': { lat: 46.0207, lng: 7.7491 },

  // Азия
  'Bali': { lat: -8.4095, lng: 115.1889 },
  'Bangkok': { lat: 13.7563, lng: 100.5018 },
  'Cambodia': { lat: 11.5564, lng: 104.9282 },  // Siem Reap
  'Dubai': { lat: 25.2048, lng: 55.2708 },
  'Goa': { lat: 15.2993, lng: 74.1240 },
  'Guilin': { lat: 25.2736, lng: 110.2900 },
  'Hoi An': { lat: 15.8801, lng: 108.3380 },
  'Istanbul': { lat: 41.0082, lng: 28.9784 },
  'Maldives': { lat: 3.2028, lng: 73.2207 },  // Male
  'Palawan': { lat: 9.8349, lng: 118.7384 },
  'Phuket': { lat: 7.8804, lng: 98.3923 },
  'Pokhara': { lat: 28.2096, lng: 83.9856 },
  'Seoul': { lat: 37.5665, lng: 126.9780 },
  'Tokyo': { lat: 35.6762, lng: 139.6503 },

  // Океания
  'Queenstown': { lat: -45.0312, lng: 168.6626 },
  'Sydney': { lat: -33.8688, lng: 151.2093 },

  // Африка
  'Cape Town': { lat: -33.9249, lng: 18.4241 },
  'Giza': { lat: 29.9773, lng: 31.1325 },
  'Kenya': { lat: -1.2864, lng: 36.8172 },  // Nairobi
  'Marrakech': { lat: 31.6295, lng: -7.9811 },
  'Zanzibar': { lat: -6.1659, lng: 39.2026 },

  // Латинская Америка
  'Argentina': { lat: -34.6037, lng: -58.3816 },  // Buenos Aires
  'Cusco': { lat: -13.5319, lng: -71.9675 },
  'Medellin': { lat: 6.2442, lng: -75.5812 },
  'Patagonia': { lat: -41.8102, lng: -68.9063 },  // El Calafate
  'Rio de Janeiro': { lat: -22.9068, lng: -43.1729 },
  'Tulum': { lat: 20.2114, lng: -87.4654 },

  // Центральная Азия и СНГ
  'Almaty': { lat: 43.2220, lng: 76.8512 },
  'Issyk‑Kul': { lat: 42.4416, lng: 77.0883 },  // Cholpon-Ata
  'Shymkent': { lat: 42.3000, lng: 69.5967 },

  // Россия (популярные места отдыха)
  'Sochi': { lat: 43.5855, lng: 39.7231 },
  'Baikal': { lat: 51.8578, lng: 104.8342 },  // Листвянка
  'Altai': { lat: 51.9585, lng: 85.9603 },  // Горно-Алтайск
  'Kazan': { lat: 55.7965, lng: 49.1085 },
  'Saint Petersburg': { lat: 59.9343, lng: 30.3351 },
  'Karelia': { lat: 61.7849, lng: 34.3469 },  // Петрозаводск
  'Moscow': { lat: 55.7558, lng: 37.6173 },
  'Kamchatka': { lat: 53.0138, lng: 158.6494 },  // Петропавловск-Камчатский
  'Anapa': { lat: 44.8951, lng: 37.3167 },
  'Yamal': { lat: 66.5333, lng: 66.6000 },  // Салехард
};

(async () => {
  try {
    console.log('📖 Читаю файл properties_database.txt...');
    const filePath = path.join(__dirname, '..', 'data', 'properties_database.txt');
    const properties = parseTxtFile(filePath);

    console.log(`✅ Найдено объектов: ${properties.length}`);

    // Получаем первого пользователя для привязки объектов
    const [users] = await db.query('SELECT id FROM users LIMIT 1');
    if (users.length === 0) {
      throw new Error('В базе нет пользователей. Создайте хотя бы одного пользователя.');
    }
    const defaultUserId = users[0].id;
    console.log(`👤 Используем пользователя: ${defaultUserId}`);

    console.log('🗑️  Очищаю существующие данные...');
    await Property.destroy({ where: {}, truncate: true, cascade: true });
    await Location.destroy({ where: {}, truncate: true, cascade: true });

    console.log('💾 Загружаю данные в базу...');

    let propertyIndex = 0;
    for (const prop of properties) {
      // Создаём локацию с небольшим случайным смещением для каждого объекта
      const baseCoords = cityCoordinates[prop.city] || { lat: 0, lng: 0 };

      // Добавляем небольшое смещение (±0.01 градуса ≈ ±1км) для каждого объекта
      // чтобы они не накладывались друг на друга
      const latOffset = (Math.random() - 0.5) * 0.02;
      const lngOffset = (Math.random() - 0.5) * 0.02;

      const coords = {
        lat: baseCoords.lat + latOffset,
        lng: baseCoords.lng + lngOffset
      };

      const location = await Location.create({
        country: prop.country || 'Unknown',
        city: prop.city || 'Unknown',
        address: prop.address,
        latitude: coords.lat,
        longitude: coords.lng,
      });

      propertyIndex++;

      // Создаём объект недвижимости (ID будет сгенерирован автоматически)
      await Property.create({
        user_id: defaultUserId,
        title: prop.title,
        description: prop.description,
        price_per_night: prop.price_per_night,
        bedrooms: prop.bedrooms,
        bathrooms: prop.bathrooms,
        max_guest: prop.max_guest,
        square_meters: prop.square_meters,
        location_id: location.id,
        views_count: prop.views_count || 0,
        bookings_count: prop.bookings_count || 0,
        average_rating: prop.average_rating || 0,
        reviews_count: prop.reviews_count || 0,
        address: prop.address,
      });
    }

    console.log(`✅ Загружено ${properties.length} объектов в базу данных!`);

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    console.error(error);
  } finally {
    await db.close();
  }
})();
