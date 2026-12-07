// Error de negocio con un código HTTP y un mensaje apto para el usuario.
class AppError extends Error {
    constructor(status, message) {
        super(message);
        this.name = 'AppError';
        this.status = status;
    }
}

module.exports = AppError;
