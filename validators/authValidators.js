const { body, query } = require('express-validator');
const { USER_ROLES } = require('../constants/domain');
const { requiredText } = require('./commonValidators');

const PERSON_ROLES = [USER_ROLES.CLIENT, USER_ROLES.DELIVERY];
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const isPerson = body('roleName').isIn(PERSON_ROLES);
const isCommerce = body('roleName').equals(USER_ROLES.COMMERCE);

// .if() solo condiciona las reglas que vienen después de él.
const requiredTextIf = (condition, field, message) =>
    body(field).if(condition).trim().notEmpty().withMessage(message);

// La imagen del registro es obligatoria (foto de perfil o logo).
const requiredFileIf = (condition, field, message) =>
    body(field)
        .if(condition)
        .custom((value, { req }) => {
            if (!req.files?.[field]?.[0]) {
                throw new Error(message);
            }

            return true;
        });

const passwordFields = [
    body('password')
        .isLength({ min: 8 })
        .withMessage('La contraseña debe tener al menos 8 caracteres.'),
    body('confirmPassword')
        .custom((value, { req }) => value === req.body.password)
        .withMessage('Las contraseñas no coinciden.'),
];

const login = [
    requiredText('userNameOrEmail', 'Introduce tu usuario o correo electrónico.'),
    body('password').notEmpty().withMessage('Introduce tu contraseña.'),
];

const register = [
    body('roleName')
        .isIn([...PERSON_ROLES, USER_ROLES.COMMERCE])
        .withMessage('Selecciona un tipo de cuenta válido.'),
    requiredText('userName', 'El nombre de usuario es requerido.'),
    body('email')
        .trim()
        .isEmail()
        .withMessage('El correo es requerido y debe ser válido.'),
    requiredText('phone', 'El teléfono es requerido.'),
    ...passwordFields,
    // Cliente o delivery.
    requiredTextIf(isPerson, 'firstName', 'El nombre es requerido.'),
    requiredTextIf(isPerson, 'lastName', 'El apellido es requerido.'),
    requiredFileIf(isPerson, 'profileImage', 'Debes seleccionar una foto de perfil.'),
    // Comercio.
    requiredTextIf(isCommerce, 'name', 'El nombre del comercio es requerido.'),
    body('commerceTypeId')
        .if(isCommerce)
        .isMongoId()
        .withMessage('Selecciona un tipo de comercio.'),
    body('openingTime')
        .if(isCommerce)
        .matches(TIME_PATTERN)
        .withMessage('La hora de apertura es requerida.'),
    body('closingTime')
        .if(isCommerce)
        .matches(TIME_PATTERN)
        .withMessage('La hora de cierre es requerida.'),
    requiredFileIf(isCommerce, 'logo', 'Debes seleccionar el logo del comercio.'),
];

const forgotPassword = requiredText(
    'userNameOrEmail',
    'Introduce tu correo electrónico o nombre de usuario.',
);

const tokenQuery = query('token')
    .notEmpty()
    .withMessage('El enlace no contiene un token válido.');

const resetPassword = [
    requiredText('token', 'El enlace de recuperación no contiene un token válido.'),
    ...passwordFields,
];

module.exports = {
    forgotPassword,
    login,
    register,
    resetPassword,
    tokenQuery,
};
