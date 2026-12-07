// Ruta inexistente.
const notFound = (req, res) =>
    res.status(404).render('error', {
        title: 'Página no encontrada',
        message: 'La página que buscas no existe.',
    });

// Error no controlado: se registra y se muestra un mensaje genérico.
// eslint-disable-next-line no-unused-vars
const errorHandler = (error, req, res, next) => {
    console.error('Error no controlado:', error);

    if (res.headersSent) {
        return next(error);
    }

    return res.status(500).render('error', {
        title: 'Error',
        message: 'Ocurrió un error inesperado. Inténtalo nuevamente.',
    });
};

module.exports = {
    errorHandler,
    notFound,
};
