const isRuanganVerified = (req, res, next) => {
    const { id } = req.params;
    const { token } = req.query;
    const maxTime = 9 * 60 * 60 * 1000

    const data = req.session.verifiedRuangan?.[id];

    if (
        data &&
        data.token === token &&
        Date.now() - data.time < maxTime
    ) {
        return next();
    }

    res.redirect('/');
};

module.exports = { isRuanganVerified };