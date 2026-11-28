const { USER_ROLES } = require('../constants/domain');

const requireAuth = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    next();
};

const requireGuest = (req, res, next) => {
    if (req.session.user) {
        return res.redirect('/');
    }

    next();
};

const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.session.user) {
            return res.redirect('/login');
        }

        if (!allowedRoles.includes(req.session.user.role)) {
            return res.status(403).render('error', {
                title: 'Acceso denegado',
                message: 'No tienes permisos para acceder a esta sección.',
            });
        }

        next();
    };
};

module.exports = {
    requireAuth,
    requireGuest,
    requireRole,
};