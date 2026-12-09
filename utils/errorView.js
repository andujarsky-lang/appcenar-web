const AppError = require('./AppError');

const isHttpStatus = (status) =>
    Number.isInteger(status) && status >= 400 && status < 600;

/**
 * Código HTTP y mensaje que se muestran al usuario para un error.
 * Los errores internos (500) nunca exponen detalles técnicos.
 */
const describeError = (error, fallbackMessage) => {
    const status = isHttpStatus(error?.status) ? error.status : 500;

    if (status >= 500) {
        return { status, message: fallbackMessage };
    }

    // Errores de negocio de la web o errores devueltos por el API.
    const message =
        error instanceof AppError
            ? error.message
            : error?.data?.message || fallbackMessage;

    return { status, message };
};

// Solo se registran los errores inesperados; los de negocio ya se muestran al usuario.
const logIfUnexpected = (status, fallbackMessage, error) => {
    if (status >= 500) {
        console.error(fallbackMessage, error);
    }
};

// Mostrar la página de error genérica.
const renderError = (res, error, fallbackMessage, title = 'Error') => {
    const { status, message } = describeError(error, fallbackMessage);
    logIfUnexpected(status, fallbackMessage, error);

    return res.status(status).render('error', { title, message });
};

// Guardar el error como mensaje flash para mostrarlo tras redirigir.
const flashError = (req, error, fallbackMessage) => {
    const { status, message } = describeError(error, fallbackMessage);
    logIfUnexpected(status, fallbackMessage, error);
    req.session.flashError = message;
};

module.exports = {
    describeError,
    flashError,
    renderError,
};
