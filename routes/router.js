const express = require('express');
const router = express.Router();
const ruanganController = require('../controllers/admin.controller');
const publicController = require('../controllers/public.controller');

// Mock Data Admin (Tetap simpan jika belum ada tabel Admin)
const adminData = {
    username: 'admin',
    password: 'admin123'
};

// halaman pilih ruangan
router.get('/', publicController.index);

// verifikasi password ruangan
router.post('/ruangan/:id', publicController.verifyRuangan);

// simpan buku tamu
router.post('/save-guest', publicController.saveGuest);

router.get('/ruangan/:id', publicController.showGuest);

// ==========================================
// RUTE ADMIN (LOGIN)
// ==========================================
router.get('/admin/login', (req, res) => {
    res.render('admin/login');
});

router.post('/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (username === adminData.username && password === adminData.password) {
        res.redirect('/admin/dashboard');
    } else {
        res.send("<script>alert('Username atau Password Salah!'); window.location='/admin/login';</script>");
    }
});

// ==========================================
// RUTE CRUD RUANGAN (MENGGUNAKAN CONTROLLER)
// ==========================================

router.get('/admin/dashboard', ruanganController.dashboard);

// Data Kunjungan per Ruangan
router.get('/admin/kunjungan-ruangan/:id', ruanganController.getVisitorsByRoom);

// Export Excel per Ruangan
router.get('/admin/export-ruangan/:id', ruanganController.exportRuanganToExcel);

// Export Excel Semua Ruangan
router.get('/admin/export-semua-ruangan', ruanganController.exportAllRuanganToExcel);

// Daftar Ruangan
router.get('/admin/ruangan', ruanganController.getAllRuangan);

// Tambah Ruangan
router.get('/admin/tambah-ruangan', ruanganController.viewTambah);
router.post('/admin/tambah-ruangan', ruanganController.storeRuangan);

// Edit Ruangan
router.get('/admin/edit-ruangan/:id', ruanganController.viewEdit);
router.post('/admin/update-ruangan/:id', ruanganController.updateRuangan);

// Hapus Ruangan
router.get('/admin/hapus-ruangan/:id', ruanganController.deleteRuangan);

router.get('/admin/logout', (req, res) => {
    res.redirect('/admin/login');
});

module.exports = router;