const { body } = require('express-validator');
const { mongoIdParam } = require('./commonValidators');

const commerceTypeFields = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('El nombre debe tener entre 2 y 100 caracteres.'),
    body('description')
        .trim()
        .notEmpty()
        .withMessage('La descripción es requerida.')
        .bail()
        .isLength({ max: 500 })
        .withMessage('La descripción no puede superar 500 caracteres.'),
];

// Al crear, el icono es obligatorio; al editar es opcional.
const commerceTypeIconRequired = body('icon').custom((value, { req }) => {
    if (!req.file) {
        throw new Error('Selecciona un icono para el tipo de comercio.');
    }

    return true;
});

const adminFields = [
    body('firstName')
        .trim()
        .isLength({ min: 2, max: 60 })
        .withMessage('El nombre es requerido (2 a 60 caracteres).'),
    body('lastName')
        .trim()
        .isLength({ min: 2, max: 60 })
        .withMessage('El apellido es requerido (2 a 60 caracteres).'),
    body('identityCard')
        .trim()
        .notEmpty()
        .withMessage('La cédula es requerida.')
        .bail()
        .matches(/^\d{3}-?\d{7}-?\d$/)
        .withMessage('La cédula debe tener el formato 000-0000000-0.'),
    body('userName')
        .trim()
        .notEmpty()
        .withMessage('El usuario es requerido.')
        .bail()
        .matches(/^[a-z0-9._-]{3,50}$/i)
        .withMessage(
            'El usuario debe tener entre 3 y 50 letras, números, puntos o guiones.',
        ),
    body('email')
        .trim()
        .notEmpty()
        .withMessage('El correo es requerido.')
        .bail()
        .isEmail()
        .withMessage('El correo no es válido.'),
    body('phone')
        .trim()
        .isLength({ min: 7, max: 20 })
        .withMessage('El teléfono es requerido (7 a 20 caracteres).'),
];

// Se crea una cadena nueva en cada uso: las cadenas de express-validator
// son mutables y .optional() afectaría a las demás rutas.
const passwordRule = () =>
    body('password')
        .isLength({ min: 8, max: 72 })
        .withMessage('La contraseña debe tener entre 8 y 72 caracteres.');

// Al editar, la contraseña solo se valida si se escribe una nueva.
const confirmPasswordRule = body('confirmPassword')
    .custom((value, { req }) => !req.body.password || value === req.body.password)
    .withMessage('Las contraseñas no coinciden.');

module.exports = {
    adminId: mongoIdParam('id', 'El identificador del administrador no es válido.'),
    commerceTypeId: mongoIdParam(
        'id',
        'El identificador del tipo de comercio no es válido.',
    ),
    createAdmin: [...adminFields, passwordRule(), confirmPasswordRule],
    createCommerceType: [...commerceTypeFields, commerceTypeIconRequired],
    itbis: body('value')
        .isFloat({ min: 0, max: 100 })
        .withMessage('El ITBIS debe ser un número entre 0 y 100.'),
    updateAdmin: [
        ...adminFields,
        passwordRule().optional({ values: 'falsy' }),
        confirmPasswordRule,
    ],
    updateCommerceType: commerceTypeFields,
    userId: mongoIdParam('id', 'El identificador del usuario no es válido.'),
    userStatus: body('isActive')
        .isIn(['true', 'false'])
        .withMessage('El estado solicitado no es válido.'),
};
