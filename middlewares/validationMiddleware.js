const { validationResult } = require('express-validator');

// Errores de express-validator y, si lo hubo, el de la imagen subida.
const errorMessages = (req) => [
    ...new Set([
        ...(req.uploadError ? [req.uploadError.message] : []),
        ...validationResult(req).array().map((error) => error.msg),
    ]),
];

// Login: vuelve a mostrar el formulario con el primer error.
const validateLogin = (req, res, next) => {
    const messages = errorMessages(req);

    if (messages.length === 0) {
        return next();
    }

    return res.status(400).render('auth/login', {
        title: 'Iniciar sesión',
        error: messages[0],
        userNameOrEmail: req.body.userNameOrEmail,
    });
};

// Muestra la página de error genérica con el primer error.
const validateRequest = (req, res, next) => {
    const messages = errorMessages(req);

    if (messages.length === 0) {
        return next();
    }

    return res.status(400).render('error', {
        title: 'Solicitud inválida',
        message: messages[0],
    });
};

/**
 * Vuelve a mostrar el formulario con todos los errores y los datos que el
 * usuario ya había escrito. renderForm(req, res, message) dibuja la vista.
 */
const validateForm = (renderForm) => (req, res, next) => {
    const messages = errorMessages(req);

    if (messages.length === 0) {
        return next();
    }

    return renderForm(req, res, messages.join(' '));
};

/**
 * Guarda los errores como mensaje flash y redirige (patrón PRG).
 * redirectTo(req) indica a qué URL volver.
 */
const validateWithFlash = (redirectTo) => (req, res, next) => {
    const messages = errorMessages(req);

    if (messages.length === 0) {
        return next();
    }

    req.session.flashError = messages.join(' ');
    req.session.formDraft = req.body;

    return res.redirect(redirectTo(req));
};

module.exports = {
    validateForm,
    validateLogin,
    validateRequest,
    validateWithFlash,
};
