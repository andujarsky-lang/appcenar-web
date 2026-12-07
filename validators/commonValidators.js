const { body, param } = require('express-validator');

// El parámetro de la ruta debe ser un identificador de MongoDB.
const mongoIdParam = (name, message = 'El identificador no es válido.') =>
    param(name).isMongoId().withMessage(message);

const mongoIdBody = (name, message) =>
    body(name).isMongoId().withMessage(message);

// Campo de texto obligatorio (se recorta antes de validar).
const requiredText = (name, message) =>
    body(name).trim().notEmpty().withMessage(message);

module.exports = {
    mongoIdBody,
    mongoIdParam,
    requiredText,
};
