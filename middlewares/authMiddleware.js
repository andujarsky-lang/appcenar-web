const requireAuth = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    next();
};

const requireGuest = (req, res, next) => {
    if (req.session.user) {
        const role = req.session.user.role;

        const roleRoutes = {
            Client: '/client/home',
            Commerce: '/commerce/home',
            Delivery: '/delivery/home',
            Admin: '/'
        };

        return res.redirect(roleRoutes[role] || '/');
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