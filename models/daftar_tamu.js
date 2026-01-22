'use strict';
module.exports = (sequelize, DataTypes) => {
    const DaftarTamu = sequelize.define('daftar_tamu', {
        id_daftar_tamu: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        id_ruangan: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        nama_pengunjung: DataTypes.STRING,
        jenis_kelamin: DataTypes.STRING,
        status_pengunjung: DataTypes.STRING,
        tujuan: DataTypes.STRING,
        lembaga: DataTypes.STRING,
        alamat: DataTypes.STRING
    }, {
        tableName: 'daftar_tamu',
        timestamps: true
    });

    DaftarTamu.associate = function (models) {
        DaftarTamu.belongsTo(models.ruangan, {
            foreignKey: 'id_ruangan'
        });
    };

    return DaftarTamu;
};