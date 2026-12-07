const { findSessionAccount } = require('../services/userService');
const { destroyUserSession } = require('../services/sessionService');
const { homeForRole } = require('../utils/roleHome');

const SESSION_COOKIE = 'connect.sid';

const renderForbidden = (res) =>
    res.status(403).render('error', {
        title: 'Acceso denegado',
        message: 'No tienes permisos para acceder a esta sección.',
    });

const endSessionAndGoToLogin = async (req, res) => {
    await destroyUserSession(req);
    res.clearCookie(SESSION_COOKIE);

    return res.redirect('/login');
};

// Un usuario con sesión no vuelve a ver login/registro: va al home de su rol.
const requireGuest = async (req, res, next) => {
    if (!req.session.user) {
        return next();
    }

    const home = homeForRole(req.session.user.role);

    if (home) {
        return res.redirect(home);
    }

    await destroyUserSession(req);
    res.clearCookie(SESSION_COOKIE);

    return next();
};

/**
 * Permite el acceso solo a usuarios activos con alguno de los roles
 * indicados. Si el administrador inactiva la cuenta, la sesión se cierra.
 */
const requireRole = (...allowedRoles) => async (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    try {
        const account = await findSessionAccount(req.session.user.id);

        if (!account?.isActive) {
            return endSessionAndGoToLogin(req, res);
        }

        if (!allowedRoles.includes(account.roleName)) {
            return renderForbidden(res);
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

module.exports = {
    requireGuest,
    requireRole,
    SESSION_COOKIE,
};
