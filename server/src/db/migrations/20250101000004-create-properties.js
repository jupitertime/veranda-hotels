'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('properties', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      location_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'locations', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      title: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      price_per_night: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      bedrooms: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      bathrooms: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      max_guest: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      square_meters: Sequelize.DECIMAL(10, 2),
      photos: {
        type: Sequelize.JSONB,
        defaultValue: []
      },
      main_photo: Sequelize.TEXT,
      address: Sequelize.TEXT,
      latitude: Sequelize.DECIMAL(10, 8),
      longitude: Sequelize.DECIMAL(11, 8),
      views_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      bookings_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      average_rating: {
        type: Sequelize.DECIMAL(3, 2),
        defaultValue: 0
      },
      reviews_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      is_approved: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Индексы
    await queryInterface.addIndex('properties', ['user_id']);
    await queryInterface.addIndex('properties', ['location_id']);
    await queryInterface.addIndex('properties', ['price_per_night']);
    await queryInterface.addIndex('properties', ['average_rating']);
    await queryInterface.addIndex('properties', ['latitude', 'longitude']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('properties');
  }
};
