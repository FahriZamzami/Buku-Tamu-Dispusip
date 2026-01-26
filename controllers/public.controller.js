const { ruangan: Ruangan, daftar_tamu: DaftarTamu } = require('../models');
const crypto = require('crypto');

const publicController = {

    // 1. Halaman pilih ruangan
    index: async (req, res) => {
        const ruangan = await Ruangan.findAll();
        res.render('public/index', { ruangan });
    },

    // 2. Verifikasi password ruangan

    verifyRuangan: async (req, res) => {
        const { id } = req.params;
        const { password } = req.body;

        const room = await Ruangan.findByPk(id);
        if (!room) return res.redirect('/');

        if (room.password_ruangan !== password) {
            return res.send(`
                <script>
                    alert('Password salah!');
                    window.location='/';
                </script>
            `);
        }

        if (!req.session.verifiedRuangan) {
            req.session.verifiedRuangan = {};
        }

        const token = crypto.randomBytes(16).toString('hex');

        req.session.verifiedRuangan[id] = {
            token,
            time: Date.now()
        };

        req.session.save(() => {
            res.redirect(`/ruangan/${id}?token=${token}`);
        });
    },

    // 3. Simpan buku tamu
    saveGuest: async (req, res) => {
        try {
            const { id_ruangan, nama, jk, kategori, keperluan, lembaga, alamat } = req.body;

            await DaftarTamu.create({
                id_ruangan,
                nama_pengunjung: nama,
                jenis_kelamin: jk,
                status_pengunjung: kategori,
                tujuan: keperluan,
                lembaga,
                alamat
            });

            res.sendStatus(200);
        } catch (error) {
            console.error(error);
            res.sendStatus(500);
        }
    },

    showGuest: async (req, res) => {
        const { id } = req.params;
        const { token } = req.query;

        const room = await Ruangan.findByPk(id);
        if (!room) return res.redirect('/');

        res.render('public/guest', { 
            id,
            token,
            nama: room.nama_ruangan 
        });
    }
};

module.exports = publicController;