// // Middleware untuk logout admin jika mengakses halaman public
// const logoutAdminOnPublicAccess = (req, res, next) => {
//     // Jika ada session admin, hapus session admin
//     if (req.session && req.session.isLoggedIn && req.session.user) {
//         console.log('[LogoutAdmin] Admin session detected on public page, logging out...');
//         // Hapus session admin
//         req.session.isLoggedIn = false;
//         delete req.session.user;
//         // Simpan perubahan session
//         req.session.save((err) => {
//             if (err) {
//                 console.error('[LogoutAdmin] Error saving session:', err);
//             }
//         });
//     }
//     next();
// };

// module.exports = {
//     logoutAdminOnPublicAccess
// };
