'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('user', {
      user_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      username: Sequelize.STRING,
      password: Sequelize.STRING
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('user');
  }
};