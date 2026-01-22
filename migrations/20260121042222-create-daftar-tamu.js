'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('daftar_tamu', {
      id_daftar_tamu: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      id_ruangan: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'ruangan',
          key: 'id_ruangan'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      nama_pengunjung: Sequelize.STRING,
      jenis_kelamin: Sequelize.STRING,
      status_pengunjung: Sequelize.STRING,
      tujuan: Sequelize.STRING,
      lembaga: Sequelize.STRING,
      alamat: Sequelize.STRING,
      createdAt: Sequelize.DATE,
      updatedAt: Sequelize.DATE
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('daftar_tamu');
  }
};