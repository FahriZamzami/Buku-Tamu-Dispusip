const express = require('express');
const router = express.Router();
const ruanganController = require('../controllers/admin.controller');
const publicController = require('../controllers/public.controller');
const { isAuthenticated, redirectIfAuthenticated } = require('../middleware/auth');
const { isRuanganVerified } = require('../middleware/ruanganAuth');
const { logoutAdminOnPublicAccess } = require('../middleware/logoutAdmin');

// halaman pilih ruangan (logout admin jika mengakses)
router.get('/', logoutAdminOnPublicAccess, publicController.index);

// verifikasi password ruangan (logout admin jika mengakses)
router.post('/ruangan/:id', logoutAdminOnPublicAccess, publicController.verifyRuangan);

// simpan buku tamu (logout admin jika mengakses)
router.post('/save-guest', logoutAdminOnPublicAccess, publicController.saveGuest);

// Halaman form guest (logout admin jika mengakses)
router.get('/ruangan/:id', logoutAdminOnPublicAccess, isRuanganVerified, publicController.showGuest);

// ==========================================
// RUTE ADMIN (LOGIN)
// ==========================================
router.get('/admin/login', redirectIfAuthenticated, (req, res) => {
    res.render('admin/login');
});

router.post('/admin/login', redirectIfAuthenticated, ruanganController.login);

// ==========================================
// RUTE CRUD RUANGAN (MENGGUNAKAN CONTROLLER)
// ==========================================
// Semua route admin memerlukan authentication
router.get('/admin/dashboard', isAuthenticated, ruanganController.dashboard);

// Data Kunjungan per Ruangan
router.get('/admin/kunjungan-ruangan/:id', isAuthenticated, ruanganController.getVisitorsByRoom);

// Export Excel per Ruangan
router.get('/admin/export-ruangan/:id', isAuthenticated, ruanganController.exportRuanganToExcel);

// Export Excel Semua Ruangan
router.get('/admin/export-semua-ruangan', isAuthenticated, ruanganController.exportAllRuanganToExcel);

// Daftar Ruangan
router.get('/admin/ruangan', isAuthenticated, ruanganController.getAllRuangan);

// Tambah Ruangan
router.get('/admin/tambah-ruangan', isAuthenticated, ruanganController.viewTambah);
router.post('/admin/tambah-ruangan', isAuthenticated, ruanganController.storeRuangan);

// Edit Ruangan
router.get('/admin/edit-ruangan/:id', isAuthenticated, ruanganController.viewEdit);
router.post('/admin/update-ruangan/:id', isAuthenticated, ruanganController.updateRuangan);

// Hapus Ruangan
router.get('/admin/hapus-ruangan/:id', isAuthenticated, ruanganController.deleteRuangan);

// Logout
router.get('/admin/logout', isAuthenticated, ruanganController.logout);

module.exports = router;