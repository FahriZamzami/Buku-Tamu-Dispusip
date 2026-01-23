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

        // Set session untuk verifikasi ruangan (initial session, akan di-extend di middleware)
        if (!req.session.verifiedRuangan) {
            req.session.verifiedRuangan = {};
        }
        req.session.verifiedRuangan[id] = true; // Initial flag
        req.session.verifiedRuanganTime = Date.now();
        
        console.log(`[VerifyRuangan] Session set for room ${id}:`, {
            verifiedRuangan: req.session.verifiedRuangan,
            time: req.session.verifiedRuanganTime
        });
        
        // Simpan session sebelum redirect
        req.session.save((err) => {
            if (err) {
                console.error('Session save error:', err);
                return res.redirect('/');
            }
            console.log(`[VerifyRuangan] Session saved, redirecting to /ruangan/${id}`);
            // jika benar → redirect ke halaman buku tamu
            res.redirect(`/ruangan/${id}`);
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

        // Set session untuk allow redirect setelah submit (hanya 10 detik, one-time access)
        if (!req.session.verifiedRuangan) {
            req.session.verifiedRuangan = {};
        }
        req.session.verifiedRuangan[id_ruangan] = 'extended'; // Extended flag untuk submit
        req.session.verifiedRuanganTime = Date.now();

        // Simpan session dan redirect
        req.session.save((err) => {
            if (err) {
                console.error('Session save error:', err);
            }
            // 🔥 KUNCI UTAMA: balik ke halaman guest yang sama
            res.send(`
                <script>
                    alert('Terima kasih, data kunjungan tersimpan!');
                    window.location='/ruangan/${id_ruangan}';
                </script>
            `);
        });
    },

    showGuest: async (req, res) => {
        const { id } = req.params;

        // Middleware sudah handle verifikasi, tapi pastikan session sudah dihapus
        // (karena middleware menghapus session setelah verifikasi pertama)
        // Jadi jika sampai di sini, berarti sudah terverifikasi dan session sudah dihapus

        const room = await Ruangan.findByPk(id);
        if (!room) {
            return res.redirect('/');
        }

        res.render('public/guest', { 
            id,
            nama: room.nama_ruangan 
        });
    }
};

module.exports = publicController;