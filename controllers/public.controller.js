const { ruangan: Ruangan, daftar_tamu: DaftarTamu } = require('../models');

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

        // jika benar → masuk halaman buku tamu
        res.render('public/guest', { 
            id,
            nama: room.nama_ruangan 
        });
    },

    // 3. Simpan buku tamu
    saveGuest: async (req, res) => {
        const {
            id_ruangan,
            nama,
            jk,
            kategori,
            keperluan,
            lembaga,
            alamat
        } = req.body;

        await DaftarTamu.create({
            id_ruangan,
            nama_pengunjung: nama,
            jenis_kelamin: jk,
            status_pengunjung: kategori,
            tujuan: keperluan,
            lembaga,
            alamat
        });

        // 🔥 KUNCI UTAMA: balik ke halaman guest yang sama
        res.send(`
            <script>
                alert('Terima kasih, data kunjungan tersimpan!');
                window.location='/ruangan/${id_ruangan}';
            </script>
        `);
    },

    showGuest: async (req, res) => {
        const { id } = req.params;

        const room = await Ruangan.findByPk(id);
        if (!room) return res.redirect('/');

        res.render('public/guest', { 
            id,
            nama: room.nama_ruangan 
        });
    }
};

module.exports = publicController;