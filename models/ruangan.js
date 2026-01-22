'use strict';
module.exports = (sequelize, DataTypes) => {
    const Ruangan = sequelize.define('ruangan', {
        id_ruangan: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nama_ruangan: DataTypes.STRING,
        password_ruangan: DataTypes.STRING
    }, {
        tableName: 'ruangan',
        timestamps: false
    });

    Ruangan.associate = function (models) {
        Ruangan.hasMany(models.daftar_tamu, {
            foreignKey: 'id_ruangan'
        });
    };

    return Ruangan;
};