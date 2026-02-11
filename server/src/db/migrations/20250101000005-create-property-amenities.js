'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Сначала создаем расширение для UUID
    await queryInterface.sequelize.query(
      'CREATE EXTENSION IF NOT EXISTS "uuid-ossp"'
    );

    await queryInterface.createTable('property_amenities', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        primaryKey: true
      },
      property_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'properties', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      amenity_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'amenities', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Уникальное ограничение - нельзя добавить одно удобство дважды
    await queryInterface.addConstraint('property_amenities', {
      fields: ['property_id', 'amenity_id'],
      type: 'unique',
      name: 'unique_property_amenity'
    });

    await queryInterface.addIndex('property_amenities', ['property_id']);
    await queryInterface.addIndex('property_amenities', ['amenity_id']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('property_amenities');
  }
};