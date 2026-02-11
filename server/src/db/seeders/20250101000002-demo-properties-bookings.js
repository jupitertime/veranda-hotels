'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface, Sequelize) {
    // Получаем ID из предыдущего сида
    const { owner1Id, owner2Id, client1Id, client2Id, client3Id } = global.testUserIds || {};
    const { almatyId, borovoyeId, issykKulId } = global.testLocationIds || {};

    // UUID для удобств
    const wifiId = uuidv4();
    const parkingId = uuidv4();
    const poolId = uuidv4();
    const kitchenId = uuidv4();
    const bbqId = uuidv4();

    // удобства
    await queryInterface.bulkInsert(
      'amenities',
      [
        {
          id: wifiId,
          title: 'Wi-Fi',
          icon: 'wifi',
          created_at: new Date(),
        },
        {
          id: parkingId,
          title: 'Парковка',
          icon: 'parking',
          created_at: new Date(),
        },
        {
          id: poolId,
          title: 'Бассейн',
          icon: 'pool',
          created_at: new Date(),
        },
        {
          id: kitchenId,
          title: 'Кухня',
          icon: 'kitchen',
          created_at: new Date(),
        },
        {
          id: bbqId,
          title: 'Мангал',
          icon: 'bbq',
          created_at: new Date(),
        },
      ],
      {},
    );

    // UUID для объектов
    const property1Id = uuidv4();
    const property2Id = uuidv4();
    const property3Id = uuidv4();

    // объекты
    await queryInterface.bulkInsert(
      'properties',
      [
        {
          id: property1Id,
          user_id: owner1Id,
          location_id: almatyId,
          title: 'Уютный коттедж в горах Алматы',
          description:
            'Прекрасный деревянный коттедж с видом на горы. Идеально для семейного отдыха. Рядом горнолыжный курорт Шымбулак.',
          price_per_night: 45000,
          bedrooms: 3,
          bathrooms: 2,
          max_guest: 6,
          square_meters: 120,
          photos: JSON.stringify([
            'https://images.unsplash.com/photo-1518780664697-55e3ad937233',
            'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb',
          ]),
          main_photo: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233',
          address: 'Алматинская область, ущелье Медео',
          latitude: 43.222,
          longitude: 76.8512,
          views_count: 156,
          bookings_count: 12,
          average_rating: 4.8,
          reviews_count: 8,
          is_approved: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: property2Id,
          user_id: owner2Id,
          location_id: borovoyeId,
          title: 'База отдыха на озере Боровое',
          description:
            'Комфортабельная база отдыха с собственным пляжем. Включает баню, мангальную зону, и детскую площадку.',
          price_per_night: 35000,
          bedrooms: 4,
          bathrooms: 2,
          max_guest: 8,
          square_meters: 150,
          photos: JSON.stringify([
            'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2',
            'https://images.unsplash.com/photo-1564013799919-ab600027ffc6',
          ]),
          main_photo: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2',
          address: 'Акмолинская область, Бурабай, ул. Кенесары 15',
          latitude: 53.0853,
          longitude: 70.2906,
          views_count: 243,
          bookings_count: 18,
          average_rating: 4.9,
          reviews_count: 15,
          is_approved: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: property3Id,
          user_id: owner1Id,
          location_id: issykKulId,
          title: 'Вилла у озера Иссык-Куль',
          description:
            'Роскошная вилла с панорамным видом на озеро. Частный пляж, бассейн, джакузи.',
          price_per_night: 75000,
          bedrooms: 5,
          bathrooms: 3,
          max_guest: 10,
          square_meters: 200,
          photos: JSON.stringify([
            'https://images.unsplash.com/photo-1613490493576-7fde63acd811',
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c',
          ]),
          main_photo: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811',
          address: 'Озеро Иссык-Куль, северный берег, коттеджный поселок',
          latitude: 42.4304,
          longitude: 77.0947,
          views_count: 89,
          bookings_count: 5,
          average_rating: 5.0,
          reviews_count: 4,
          is_approved: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {},
    );

    // Связь properties ↔ amenities
    await queryInterface.bulkInsert(
      'property_amenities',
      [
        // Property 1 - коттедж Алматы
        {
          id: uuidv4(),
          property_id: property1Id,
          amenity_id: wifiId,
          created_at: new Date(),
        },
        {
          id: uuidv4(),
          property_id: property1Id,
          amenity_id: parkingId,
          created_at: new Date(),
        },
        {
          id: uuidv4(),
          property_id: property1Id,
          amenity_id: kitchenId,
          created_at: new Date(),
        },
        {
          id: uuidv4(),
          property_id: property1Id,
          amenity_id: bbqId,
          created_at: new Date(),
        },
        // Property 2 - база Боровое
        {
          id: uuidv4(),
          property_id: property2Id,
          amenity_id: wifiId,
          created_at: new Date(),
        },
        {
          id: uuidv4(),
          property_id: property2Id,
          amenity_id: parkingId,
          created_at: new Date(),
        },
        {
          id: uuidv4(),
          property_id: property2Id,
          amenity_id: poolId,
          created_at: new Date(),
        },
        {
          id: uuidv4(),
          property_id: property2Id,
          amenity_id: kitchenId,
          created_at: new Date(),
        },
        {
          id: uuidv4(),
          property_id: property2Id,
          amenity_id: bbqId,
          created_at: new Date(),
        },
        // Property 3 - вилла Иссык-Куль
        {
          id: uuidv4(),
          property_id: property3Id,
          amenity_id: wifiId,
          created_at: new Date(),
        },
        {
          id: uuidv4(),
          property_id: property3Id,
          amenity_id: parkingId,
          created_at: new Date(),
        },
        {
          id: uuidv4(),
          property_id: property3Id,
          amenity_id: poolId,
          created_at: new Date(),
        },
        {
          id: uuidv4(),
          property_id: property3Id,
          amenity_id: kitchenId,
          created_at: new Date(),
        },
      ],
      {},
    );

    // Бронирования
    await queryInterface.bulkInsert(
      'bookings',
      [        {
        id: uuidv4(),
        property_id: property1Id,
        user_id: client1Id,
        check_in: '2026-02-15',
        check_out: '2026-02-20',
        guests_count: 4,
        nights_count: 5,
        base_price_per_night: 45000,
        total_price: 225000,
        status: 'pending',
        special_requests: 'Ранний заезд в 12:00',
        created_at: new Date(),
        updated_at: new Date(),
      },
        {
          id: uuidv4(),
          property_id: property1Id,
          user_id: client1Id,
          check_in: '2026-01-15',
          check_out: '2026-01-20',
          guests_count: 4,
          nights_count: 5,
          base_price_per_night: 45000,
          total_price: 225000,
          status: 'confirmed',
          special_requests: 'Ранний заезд в 12:00',
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: uuidv4(),
          property_id: property2Id,
          user_id: client1Id,
          check_in: '2026-02-10',
          check_out: '2026-02-13',
          guests_count: 6,
          nights_count: 3,
          base_price_per_night: 35000,
          total_price: 105000,
          status: 'pending',
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: uuidv4(),
          property_id: property2Id,
          user_id: client3Id,
          check_in: '2026-12-18',
          check_out: '2026-12-25',
          guests_count: 1,
          nights_count: 7,
          base_price_per_night: 35000,
          total_price: 105000,
          status: 'completed',
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {},
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('bookings', null, {});
    await queryInterface.bulkDelete('property_amenities', null, {});
    await queryInterface.bulkDelete('properties', null, {});
    await queryInterface.bulkDelete('amenities', null, {});
  },
};
