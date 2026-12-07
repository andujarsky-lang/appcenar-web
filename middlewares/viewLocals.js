const { USER_ROLES } = require('../constants/domain');

/**
 * Datos comunes para todas las vistas: rol del usuario (menú), mensajes
 * flash de un solo uso y cantidad de productos del pedido en curso.
 */
const viewLocals = (req, res, next) => {
    const role = req.session.user?.role;

    res.locals.isAuthenticated = Boolean(req.session.user);
    res.locals.isAdmin = role === USER_ROLES.ADMIN;
    res.locals.isClient = role === USER_ROLES.CLIENT;
    res.locals.isCommerce = role === USER_ROLES.COMMERCE;
    res.locals.isDelivery = role === USER_ROLES.DELIVERY;

    res.locals.success = req.session.flashSuccess || null;
    res.locals.error = req.session.flashError || null;
    delete req.session.flashSuccess;
    delete req.session.flashError;

    res.locals.cartCount = req.session.cart?.items?.length || 0;

    next();
};

module.exports = viewLocals;
