const express = require('express');
const router = express.Router();
const ruanganController = require('../controllers/admin.controller');
const publicController = require('../controllers/public.controller');
const { 
    isAdminAuthenticated, 
    redirectIfAdminAuthenticated 
} = require('../middleware/auth');
const { isRuanganVerified } = require('../middleware/ruanganAuth');
// const { logoutAdminOnPublicAccess } = require('../middleware/logoutAdmin');

router.get('/', publicController.index);
router.post('/ruangan/:id', publicController.verifyRuangan);
router.post('/save-guest', publicController.saveGuest);
router.get('/ruangan/:id', isRuanganVerified, publicController.showGuest);

// ==========================================
// RUTE ADMIN (LOGIN)
// ==========================================
router.get('/admin/login', redirectIfAdminAuthenticated, (req, res) => {
    res.render('admin/login');
});

router.post('/admin/login', redirectIfAdminAuthenticated, ruanganController.login);

router.get('/admin/dashboard', isAdminAuthenticated, ruanganController.dashboard);
router.get('/admin/kunjungan-ruangan/:id', isAdminAuthenticated, ruanganController.getVisitorsByRoom);
router.get('/admin/export-ruangan/:id', isAdminAuthenticated, ruanganController.exportRuanganToExcel);
router.get('/admin/export-semua-ruangan', isAdminAuthenticated, ruanganController.exportAllRuanganToExcel);
router.get('/admin/ruangan', isAdminAuthenticated, ruanganController.getAllRuangan);
router.get('/admin/tambah-ruangan', isAdminAuthenticated, ruanganController.viewTambah);
router.post('/admin/tambah-ruangan', isAdminAuthenticated, ruanganController.storeRuangan);
router.get('/admin/edit-ruangan/:id', isAdminAuthenticated, ruanganController.viewEdit);
router.post('/admin/update-ruangan/:id', isAdminAuthenticated, ruanganController.updateRuangan);
router.get('/admin/hapus-ruangan/:id', isAdminAuthenticated, ruanganController.deleteRuangan);
router.get('/admin/logout', isAdminAuthenticated, ruanganController.logout);

module.exports = router;