'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ruangan', {
      id_ruangan: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      nama_ruangan: Sequelize.STRING,
      password_ruangan: Sequelize.STRING
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ruangan');
  }
};