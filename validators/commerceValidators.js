const { body } = require('express-validator');
const { mongoIdParam, requiredText } = require('./commonValidators');

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const categoryBody = [
    requiredText('name', 'El nombre de la categoría es requerido.'),
    requiredText('description', 'La descripción de la categoría es requerida.'),
];

const productFields = [
    requiredText('name', 'El nombre del producto es requerido.'),
    requiredText('description', 'La descripción del producto es requerida.'),
    body('price')
        .isFloat({ gt: 0 })
        .withMessage('El precio debe ser un número mayor que 0.'),
    body('categoryId')
        .isMongoId()
        .withMessage('Selecciona una categoría.'),
];

// Al crear, la foto del producto es obligatoria.
const productImageRequired = body('image').custom((value, { req }) => {
    if (!req.file) {
        throw new Error('Debes seleccionar una imagen para el producto.');
    }

    return true;
});

const profileBody = [
    body('email')
        .trim()
        .isEmail()
        .withMessage('El correo es requerido y debe ser válido.'),
    requiredText('phone', 'El teléfono es requerido.'),
    body('openingTime')
        .matches(TIME_PATTERN)
        .withMessage('La hora de apertura es requerida.'),
    body('closingTime')
        .matches(TIME_PATTERN)
        .withMessage('La hora de cierre es requerida.'),
];

module.exports = {
    categoryBody,
    categoryId: mongoIdParam('id', 'La categoría no es válida.'),
    createProduct: [...productFields, productImageRequired],
    orderId: mongoIdParam('id', 'El pedido no es válido.'),
    productId: mongoIdParam('id', 'El producto no es válido.'),
    profileBody,
    updateProduct: productFields,
};
