'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Hash password admin123 menggunakan bcrypt
    const bcrypt = require('bcrypt');
    const hashedPassword = await bcrypt.hash('admin123', 10);

    await queryInterface.bulkInsert('user', [
      {
        username: 'admin',
        password: hashedPassword
      }
    ], {
      ignoreDuplicates: true
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('user', {
      username: 'admin'
    }, {});
  }
};
