// Middleware untuk memastikan password ruangan sudah diverifikasi
const isRuanganVerified = (req, res, next) => {
    const { id } = req.params;
    
    // Pastikan session ada
    if (!req.session) {
        console.log('[RuanganAuth] No session found, redirecting to /');
        return res.redirect('/');
    }
    
    // Cek apakah session memiliki verifikasi untuk ruangan ini
    const verificationStatus = req.session.verifiedRuangan && req.session.verifiedRuangan[id];
    
    if (verificationStatus) {
        const sessionTime = req.session.verifiedRuanganTime || 0;
        const timeDiff = Date.now() - sessionTime;
        
        // Jika ini akses pertama setelah verifikasi (dalam 10 detik), allow dan hapus session setelah render
        if (verificationStatus === true && timeDiff < 10 * 1000) {
            console.log(`[RuanganAuth] First access after verification for room ${id}, allowing one-time access`);
            // Hapus session setelah allow (one-time access)
            delete req.session.verifiedRuangan[id];
            if (req.session.verifiedRuangan && Object.keys(req.session.verifiedRuangan).length === 0) {
                delete req.session.verifiedRuanganTime;
            }
            return next();
        }
        
        // Jika session extended (dari submit form), cek apakah masih valid (10 detik)
        if (verificationStatus === 'extended') {
            const tenSeconds = 10 * 1000; // 10 detik
            if (timeDiff < tenSeconds) {
                console.log(`[RuanganAuth] Extended session valid for room ${id} (from submit)`);
                // Hapus session setelah allow (one-time access)
                delete req.session.verifiedRuangan[id];
                if (req.session.verifiedRuangan && Object.keys(req.session.verifiedRuangan).length === 0) {
                    delete req.session.verifiedRuanganTime;
                }
                return next();
            } else {
                // Extended session expired
                console.log(`[RuanganAuth] Extended session expired for room ${id}`);
                delete req.session.verifiedRuangan[id];
                if (req.session.verifiedRuangan && Object.keys(req.session.verifiedRuangan).length === 0) {
                    delete req.session.verifiedRuanganTime;
                }
            }
        } else {
            // Initial session expired (lebih dari 10 detik tapi bukan extended)
            console.log(`[RuanganAuth] Initial session expired for room ${id}`);
            delete req.session.verifiedRuangan[id];
            if (req.session.verifiedRuangan && Object.keys(req.session.verifiedRuangan).length === 0) {
                delete req.session.verifiedRuanganTime;
            }
        }
    } else {
        console.log(`[RuanganAuth] Room ${id} not verified, redirecting to /`);
    }
    
    // Jika belum terverifikasi atau expired, redirect ke halaman utama
    return res.redirect('/');
};

module.exports = {
    isRuanganVerified
};
