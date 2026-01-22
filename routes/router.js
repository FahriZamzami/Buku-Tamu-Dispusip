const express = require('express');
const router = express.Router();

// Mock Data Ruangan
let ruanganData = [
    { id_ruangan: 1, nama_ruangan: 'Ruangan Utama', password_ruangan: 'alpha' },
    { id_ruangan: 2, nama_ruangan: 'Ruangan Referensi', password_ruangan: 'beta' },
    { id_ruangan: 3, nama_ruangan: 'Ruangan Anak', password_ruangan: 'gamma' }
];

// Mock Data Admin
const adminData = {
    username: 'admin',
    password: 'admin123'
};

// ... (RUTE PUBLIK TETAP SAMA) ...
router.get('/', (req, res) => {
    res.render('public/index', { ruangan: ruanganData });
});

router.post('/ruangan/:id', (req, res) => {
    const { id } = req.params;
    const { password } = req.body;
    const ruangan = ruanganData.find(r => r.id_ruangan == id);

    if (ruangan && ruangan.password_ruangan === password) {
        res.redirect(`/ruangan/${id}`);
    } else {
        res.send("<script>alert('Password ruangan salah!'); window.location='/';</script>");
    }
});

router.get('/ruangan/:id', (req, res) => {
    const { id } = req.params;
    const ruanganExist = ruanganData.some(r => r.id_ruangan == id);
    if (!ruanganExist) return res.redirect('/');
    res.render('public/guest', { id: id });
});

// ==========================================
// RUTE ADMIN
// ==========================================

router.get('/admin/login', (req, res) => {
    res.render('admin/login');
});

router.post('/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (username === adminData.username && password === adminData.password) {
        res.redirect('/admin/dashboard');
    } else {
        res.send("<script>alert('Username atau Password Admin Salah!'); window.location='/admin/login';</script>");
    }
});

// DASHBOARD - Set currentPage: 'dashboard'
router.get('/admin/dashboard', (req, res) => {
    res.render('admin/dashboard', { 
        currentPage: 'dashboard' 
    });
});

// DAFTAR RUANGAN - Set currentPage: 'ruangan'
router.get('/admin/ruangan', (req, res) => {
    res.render('admin/ruangan', { 
        currentPage: 'ruangan', 
        ruangan: ruanganData 
    });
});

// TAMBAH RUANGAN - Set currentPage: 'tambah'
router.get('/admin/tambah-ruangan', (req, res) => {
    res.render('admin/tambah_ruangan', { 
        currentPage: 'tambah' 
    });
});

/**
 * Proses Simpan Ruangan Baru
 */
router.post('/admin/tambah-ruangan', (req, res) => {
    const { nama_ruangan, password_ruangan } = req.body;

    const newId = ruanganData.length > 0 ? Math.max(...ruanganData.map(r => r.id_ruangan)) + 1 : 1;
    ruanganData.push({
        id_ruangan: newId,
        nama_ruangan: nama_ruangan,
        password_ruangan: password_ruangan
    });

    res.send("<script>alert('Ruangan berhasil ditambahkan!'); window.location='/admin/ruangan';</script>");
});

// EDIT RUANGAN - Set currentPage: 'ruangan' (karena bagian dari manajemen ruangan)
router.get('/admin/edit-ruangan/:id', (req, res) => {
    const { id } = req.params;
    const ruangan = ruanganData.find(r => r.id_ruangan == id);
    
    if (!ruangan) return res.redirect('/admin/ruangan');

    res.render('admin/edit_ruangan', { 
        currentPage: 'ruangan', 
        ruangan: ruangan 
    });
});

/**
 * Proses Update Ruangan
 */
router.post('/admin/update-ruangan/:id', (req, res) => {
    const { id } = req.params;
    const { nama_ruangan, password_ruangan } = req.body;
    
    const index = ruanganData.findIndex(r => r.id_ruangan == id);
    if (index !== -1) {
        ruanganData[index].nama_ruangan = nama_ruangan;
        ruanganData[index].password_ruangan = password_ruangan;
    }

    res.send("<script>alert('Data ruangan berhasil diperbarui!'); window.location='/admin/ruangan';</script>");
});

// HAPUS RUANGAN
router.get('/admin/hapus-ruangan/:id', (req, res) => {
    const { id } = req.params;
    ruanganData = ruanganData.filter(r => r.id_ruangan != id);
    res.send("<script>alert('Ruangan berhasil dihapus!'); window.location='/admin/ruangan';</script>");
});

router.get('/admin/logout', (req, res) => {
    res.redirect('/admin/login');
});

module.exports = router;