'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Добавляем колонку is_approved, если её еще нет
    const tableDescription = await queryInterface.describeTable('properties');
    
    if (!tableDescription.is_approved) {
      await queryInterface.addColumn('properties', 'is_approved', {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: 'Флаг одобрения объявления администратором'
      });
    }
  },

  async down(queryInterface, Sequelize) {
    // Удаляем колонку при откате миграции
    await queryInterface.removeColumn('properties', 'is_approved');
  }
};

