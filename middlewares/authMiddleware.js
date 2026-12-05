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
            Admin: '/admin/dashboard'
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

const requireActiveRole = (...allowedRoles) => {
    return async (req, res, next) => {
        if (!req.session.user) {
            return res.redirect('/login');
        }

        try {
            const { User } = require('../models');
            const user = await User.findById(req.session.user.id)
                .populate('role', 'name')
                .lean();

            if (!user?.isActive) {
                return req.session.destroy(() => {
                    res.clearCookie('connect.sid');
                    res.redirect('/login');
                });
            }

            if (!allowedRoles.includes(user.role?.name)) {
                return res.status(403).render('error', {
                    title: 'Acceso denegado',
                    message:
                        'No tienes permisos para acceder a esta sección.',
                });
            }

            return next();
        } catch (error) {
            console.error('Error al validar la sesión:', error);

            return res.status(500).render('error', {
                title: 'Error',
                message: 'No fue posible validar tu sesión.',
            });
        }
    };
};

module.exports = {
    requireActiveRole,
    requireAuth,
    requireGuest,
    requireRole,
};
