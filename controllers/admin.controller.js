const { ruangan: Ruangan, daftar_tamu: DaftarTamu } = require('../models');
const { Op, fn, col, literal } = require('sequelize');

function toTitleCase(str) {
    return str
        .toLowerCase()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

const adminController = {

    dashboard: async (req, res) => {
        const { start, end, room } = req.query;

        const whereDate = start && end ? {
            createdAt: {
                [Op.between]: [start + ' 00:00:00', end + ' 23:59:59']
            }
        } : {};

        const whereRoom = room && room !== 'all'
            ? { id_ruangan: room }
            : {};

        const total = await DaftarTamu.count({
            where: { ...whereDate, ...whereRoom }
        });

        const populerRaw = await DaftarTamu.findAll({
            attributes: [
                'id_ruangan',
                [fn('COUNT', col('id_ruangan')), 'total']
            ],
            group: ['id_ruangan'],
            order: [[literal('total'), 'DESC']],
            limit: 1,
            raw: true
        });

        let populer = null;
        if (populerRaw.length > 0) {
            populer = await Ruangan.findByPk(populerRaw[0].id_ruangan);
            populer.total = populerRaw[0].total;
        }

        const chart = await DaftarTamu.findAll({
            attributes: [
                [fn('DATE', col('createdAt')), 'day'],
                [fn('COUNT', col('id_daftar_tamu')), 'total']
            ],
            where: { ...whereDate, ...whereRoom },
            group: [fn('DATE', col('createdAt'))],
            order: [[fn('DATE', col('createdAt')), 'ASC']]
        });

        const ruangan = await Ruangan.findAll();

        const daysCount = chart.length;
        const rataRata = daysCount > 0 
            ? Math.round(total / daysCount) 
            : 0;

        const statRuangan = await DaftarTamu.findAll({
            attributes: [
                'id_ruangan',
                [fn('COUNT', col('daftar_tamu.id_ruangan')), 'total']
            ],
            include: [{
                model: Ruangan,
                attributes: ['nama_ruangan']
            }],
            group: ['daftar_tamu.id_ruangan', 'ruangan.id_ruangan'],
            order: [[literal('total'), 'DESC']],
            raw: false
        });

        res.render('admin/dashboard', {
            total,
            populer,
            chart,
            ruangan,
            rataRata,
            statRuangan,
            currentPage: 'dashboard'
        });
    },

    getAllRuangan: async (req, res) => {
        const ruangan = await Ruangan.findAll();
        res.render('admin/ruangan', { ruangan, currentPage: 'ruangan' });
    },

    viewTambah: (req, res) => {
        res.render('admin/tambah_ruangan', { currentPage: 'tambah' });
    },

    storeRuangan: async (req, res) => {
        const { nama_ruangan, password_ruangan } = req.body;

        await Ruangan.create({
            nama_ruangan: toTitleCase(
                nama_ruangan
                    .trim()
                    .replace(/\s+/g, ' ')
            ),
            password_ruangan
        });

        res.redirect('/admin/ruangan');
    },

    viewEdit: async (req, res) => {
        const ruangan = await Ruangan.findByPk(req.params.id);
        res.render('admin/edit_ruangan', { ruangan, currentPage: 'ruangan' });
    },

    updateRuangan: async (req, res) => {
        const { nama_ruangan, password_ruangan } = req.body;

        await Ruangan.update({
            nama_ruangan: toTitleCase(
                nama_ruangan
                    .trim()
                    .replace(/\s+/g, ' ')
            ),
            password_ruangan
        }, {
            where: { id_ruangan: req.params.id }
        });

        res.redirect('/admin/ruangan');
    },

    deleteRuangan: async (req, res) => {
        await Ruangan.destroy({
            where: { id_ruangan: req.params.id }
        });
        res.redirect('/admin/ruangan');
    }
};

module.exports = adminController; // INI WAJIB