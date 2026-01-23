const { Sequelize } = require('sequelize');

// Gunakan environment variable jika ada, jika tidak gunakan default
const dbName = process.env.DB_NAME || 'buku_tamu';
const dbUser = process.env.DB_USERNAME || 'root';
const dbPassword = process.env.DB_PASSWORD || '';
const dbHost = process.env.DB_HOST || 'localhost';

const sequelize = new Sequelize(dbName, dbUser, dbPassword, {
    host: dbHost,
    dialect: 'mysql',
    logging: false
});

module.exports = sequelize;