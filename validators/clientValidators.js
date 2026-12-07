const { mongoIdBody, mongoIdParam, requiredText } = require('./commonValidators');

const addressBody = [
    requiredText('label', 'El nombre de la dirección es requerido.'),
    requiredText('street', 'La calle es requerida.'),
    requiredText('sector', 'El sector es requerido.'),
    requiredText('city', 'La ciudad es requerida.'),
    requiredText('reference', 'La referencia es requerida.'),
];

const profileBody = [
    requiredText('firstName', 'El nombre es requerido.'),
    requiredText('lastName', 'El apellido es requerido.'),
    requiredText('phone', 'El teléfono es requerido.'),
];

module.exports = {
    addressBody,
    addressId: mongoIdParam(
        'addressId',
        'El identificador de la dirección no es válido.',
    ),
    addToCart: [
        mongoIdParam('productId', 'El producto no es válido.'),
        mongoIdBody('commerceId', 'El comercio no es válido.'),
    ],
    commerceId: mongoIdParam('commerceId', 'El comercio no es válido.'),
    commerceTypeId: mongoIdParam(
        'commerceTypeId',
        'El tipo de comercio seleccionado no es válido.',
    ),
    createOrder: mongoIdBody(
        'addressId',
        'Selecciona una dirección de entrega.',
    ),
    orderId: mongoIdParam(
        'orderId',
        'El identificador del pedido no es válido.',
    ),
    productId: mongoIdParam('productId', 'El producto no es válido.'),
    profileBody,
};
