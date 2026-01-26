// middleware/adminAuth.js
const isAdminAuthenticated = (req, res, next) => {
    if (req.session.admin) {
        return next();
    }
    res.redirect('/admin/login');
};

const redirectIfAdminAuthenticated = (req, res, next) => {
    if (req.session.admin) {
        return res.redirect('/admin/dashboard');
    }
    next();
};

module.exports = {
    isAdminAuthenticated,
    redirectIfAdminAuthenticated
};