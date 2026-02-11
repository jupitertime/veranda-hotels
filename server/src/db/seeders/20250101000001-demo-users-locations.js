'use strict';
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');

module.exports = {
  async up(queryInterface, Sequelize) {
    const saltRounds = 10;
    const password = 'Admin123!'; // Новый пароль для всех пользователей
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    // UUID для пользователей
    const adminId = uuidv4();
    const owner1Id = uuidv4();
    const owner2Id = uuidv4();
    const client1Id = uuidv4();
    const client2Id = uuidv4();
    const client3Id = uuidv4();

    // UUID для локаций
    const almatyId = uuidv4();
    const borovoyeId = uuidv4();
    const issykKulId = uuidv4();

    // пользователи
    await queryInterface.bulkInsert(
      'users',
      [
        {
          id: adminId,
          username: 'admin',
          email: 'admin@booking.kz',
          password: hashedPassword, // hashed password
          role: 'admin',
          phone: '+77001234567',
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: owner1Id,
          username: 'ivanov_properties',
          email: 'ivanov@mail.ru',
          password: hashedPassword,
          role: 'owner',
          phone: '+77017777777',
          avatar: 'https://i.pravatar.cc/150?img=12',
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: owner2Id,
          username: 'resort_almaty',
          email: 'resort@gmail.com',
          password: hashedPassword,
          role: 'owner',
          phone: '+77018888888',
          avatar: 'https://i.pravatar.cc/150?img=33',
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: client1Id,
          username: 'anna_traveler',
          email: 'anna@gmail.com',
          password: '$2b$10$XqJ5YYqYqYqYqYqYqYqYqOZVz5v5v5v5v5v5v5v5v5v5v5v5v5',
          role: 'client',
          phone: '+77012222222',
          avatar: 'https://i.pravatar.cc/150?img=47',
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: client3Id,
          username: 'snejana_V',
          email: 'snejana_vern@yandex.ru',
          password: hashedPassword,
          role: 'client',
          phone: '+66065555555',
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: client2Id,
          username: 'dmitry_k',
          email: 'dmitry@yandex.ru',
          password: '$2b$10$XqJ5YYqYqYqYqYqYqYqYqOZVz5v5v5v5v5v5v5v5v5v5v5v5v5',
          role: 'client',
          phone: '+77013333333',
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {},
    );

    // локации
    await queryInterface.bulkInsert('locations', [
      {
        id: almatyId,
        country: 'Kazakhstan',
        city: 'Алматы', // Изменено на кириллицу для совместимости с поиском
        address: 'Алматинская область, горы Алатау',
        latitude: 43.2220,
        longitude: 76.8512,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: borovoyeId,
        country: 'Kazakhstan',
        city: 'Borovoye',
        address: 'Акмолинская область, Бурабай',
        latitude: 53.0853,
        longitude: 70.2906,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: issykKulId,
        country: 'Kyrgyzstan',
        city: 'Issyk-Kul',
        address: 'Озеро Иссык-Куль, северный берег',
        latitude: 42.4304,
        longitude: 77.0947,
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});

    // Сохраняем ID для следующего сида
    global.testUserIds = { adminId, owner1Id, owner2Id, client1Id, client2Id, client3Id };
    global.testLocationIds = { almatyId, borovoyeId, issykKulId };
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('locations', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
