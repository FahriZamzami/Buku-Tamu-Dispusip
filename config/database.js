const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('buku_tamu', 'root', '', {
    host: 'localhost',
    dialect: 'mysql'
});

module.exports = sequelize;