const { Sequelize } = require('sequelize');
const fs = require('fs');
const path = require('path');

const db = new Sequelize('postgres://postgres:123@localhost:5432/AIRBNB', {
  logging: false
});

(async () => {
  try {
    const [properties] = await db.query(`
      SELECT
        p.id,
        p.title,
        p.description,
        p.price_per_night,
        p.bedrooms,
        p.bathrooms,
        p.max_guest,
        p.square_meters,
        p.views_count,
        p.bookings_count,
        p.average_rating,
        p.reviews_count,
        p.address,
        l.city,
        l.country,
        STRING_AGG(DISTINCT a.title, ', ') as amenities
      FROM properties p
      LEFT JOIN locations l ON p.location_id = l.id
      LEFT JOIN property_amenities pa ON p.id = pa.property_id
      LEFT JOIN amenities a ON pa.amenity_id = a.id
      GROUP BY p.id, l.city, l.country
      ORDER BY p.created_at DESC
    `);

    let output = '=== БАЗА ДАННЫХ НЕДВИЖИМОСТИ VERANDA ===\n\n';
    output += `Всего объектов: ${properties.length}\n\n`;

    // Статистика
    const totalPrice = properties.reduce((sum, p) => sum + parseFloat(p.price_per_night || 0), 0);
    const avgPrice = (totalPrice / properties.length).toFixed(2);
    const totalBedrooms = properties.reduce((sum, p) => sum + parseInt(p.bedrooms || 0), 0);
    const totalBookings = properties.reduce((sum, p) => sum + parseInt(p.bookings_count || 0), 0);

    output += `=== ОБЩАЯ СТАТИСТИКА ===\n`;
    output += `Средняя цена за ночь: ${avgPrice} руб\n`;
    output += `Всего спален: ${totalBedrooms}\n`;
    output += `Всего бронирований: ${totalBookings}\n`;
    output += `\n`;

    properties.forEach((p, i) => {
      output += `--- Объект №${i + 1} ---\n`;
      output += `ID: ${p.id}\n`;
      output += `Название: ${p.title}\n`;
      output += `Описание: ${p.description || 'Нет описания'}\n`;
      output += `Цена за ночь: ${p.price_per_night} руб\n`;
      output += `Спальни: ${p.bedrooms}, Ванные: ${p.bathrooms}\n`;
      output += `Максимум гостей: ${p.max_guest}\n`;
      output += `Площадь: ${p.square_meters || 'Не указана'} м²\n`;
      output += `Адрес: ${p.address || 'Не указан'}\n`;
      output += `Локация: ${p.city}, ${p.country}\n`;
      output += `Удобства: ${p.amenities || 'Не указаны'}\n`;
      output += `Просмотры: ${p.views_count}, Бронирования: ${p.bookings_count}\n`;
      output += `Рейтинг: ${p.average_rating || 0} (${p.reviews_count || 0} отзывов)\n`;
      output += `\n`;
    });

    const dataDir = path.join(__dirname, '..', 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    const filePath = path.join(dataDir, 'properties_database.txt');
    fs.writeFileSync(filePath, output, 'utf8');

    console.log(`✅ Файл создан: ${filePath}`);
    console.log(`📊 Обработано объектов: ${properties.length}`);

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await db.close();
  }
})();
