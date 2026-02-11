const { Sequelize } = require('sequelize');

const db = new Sequelize('postgres://postgres:123@localhost:5432/AIRBNB', {
  logging: false
});

(async () => {
  try {
    const [results] = await db.query(`
      SELECT p.title, l.city, l.country, l.latitude, l.longitude
      FROM properties p
      JOIN locations l ON p.location_id = l.id
      WHERE l.city IN ('Almaty', 'Shymkent')
      ORDER BY l.city
    `);

    console.log('Объекты в Казахстане:');
    console.log('='.repeat(80));

    results.forEach(r => {
      console.log(`${r.title}`);
      console.log(`  Город: ${r.city}, ${r.country}`);
      console.log(`  Координаты: ${r.latitude}, ${r.longitude}`);
      console.log('');
    });

  } catch (error) {
    console.error('Ошибка:', error.message);
  } finally {
    await db.close();
  }
})();
