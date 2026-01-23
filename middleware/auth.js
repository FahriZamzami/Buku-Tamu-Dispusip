// Middleware untuk memastikan user sudah login
const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.isLoggedIn && req.session.user) {
        return next();
    }
    res.redirect('/admin/login');
};

// Middleware untuk redirect jika sudah login
const redirectIfAuthenticated = (req, res, next) => {
    if (req.session && req.session.isLoggedIn && req.session.user) {
        return res.redirect('/admin/dashboard');
    }
    next();
};

module.exports = {
    isAuthenticated,
    redirectIfAuthenticated
};
