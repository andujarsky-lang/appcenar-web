const showClientHome = (req, res) => {
    res.render('client/home', {
        title: 'Inicio | AppCenar',
        user: req.session.user,
    });
};

module.exports = {
    showClientHome,
};