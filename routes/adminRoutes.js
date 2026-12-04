const express = require('express');
const { body, param } = require('express-validator');
const mongoose = require('mongoose');
const {
    createCommerceType,
    deleteCommerceType,
    showCommerceTypes,
    showCreateCommerceType,
    showEditCommerceType,
    updateCommerceType,
} = require('../controllers/adminCommerceTypeController');
const {
    createAdmin,
    showAdmins,
    showClients,
    showCommerces,
    showDashboard,
    showConfiguration,
    showCreateAdmin,
    showDeliveries,
    showEditAdmin,
    updateAdmin,
    updateItbis,
    updateUserStatus,
} = require('../controllers/adminController');
const {
    requireActiveRole,
} = require('../middlewares/authMiddleware');
const {
    uploadCommerceTypeIcon,
} = require('../middlewares/uploadMiddleware');
const {
    validateRequest,
} = require('../middlewares/validationMiddleware');

const router = express.Router();

router.use(requireActiveRole('Admin'));

router.get('/dashboard', showDashboard);
router.get('/configuration', showConfiguration);
router.post(
    '/configuration/itbis',
    [
        body('value')
            .isFloat({ min: 0, max: 100 })
            .withMessage('El ITBIS debe ser un número entre 0 y 100.'),
    ],
    validateRequest,
    updateItbis,
);
const commerceTypeValidation = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('El nombre debe tener entre 2 y 100 caracteres.'),
    body('description')
        .optional({ values: 'falsy' })
        .trim()
        .isLength({ max: 500 })
        .withMessage('La descripción no puede superar 500 caracteres.'),
];

router.get('/commerce-types', showCommerceTypes);
router.get('/commerce-types/new', showCreateCommerceType);
router.post(
    '/commerce-types',
    uploadCommerceTypeIcon,
    [
        ...commerceTypeValidation,
        body('icon').custom((value, { req }) => {
            if (!req.file) {
                throw new Error(
                    'Selecciona un icono para el tipo de comercio.',
                );
            }

            return true;
        }),
    ],
    validateRequest,
    createCommerceType,
);
router.get(
    '/commerce-types/:id/edit',
    [
        param('id')
            .custom((value) => mongoose.isValidObjectId(value))
            .withMessage('El identificador del tipo de comercio no es válido.'),
    ],
    validateRequest,
    showEditCommerceType,
);
router.post(
    '/commerce-types/:id',
    uploadCommerceTypeIcon,
    [
        param('id')
            .custom((value) => mongoose.isValidObjectId(value))
            .withMessage('El identificador del tipo de comercio no es válido.'),
        ...commerceTypeValidation,
    ],
    validateRequest,
    updateCommerceType,
);
router.post(
    '/commerce-types/:id/delete',
    [
        param('id')
            .custom((value) => mongoose.isValidObjectId(value))
            .withMessage('El identificador del tipo de comercio no es válido.'),
        body('confirmName')
            .trim()
            .notEmpty()
            .withMessage('Escribe el nombre del tipo de comercio.'),
    ],
    validateRequest,
    deleteCommerceType,
);

router.get('/users/clients', showClients);
router.get('/users/deliveries', showDeliveries);
router.get('/users/commerces', showCommerces);
router.get('/users/admins', showAdmins);
router.get('/users/admins/new', showCreateAdmin);
router.post(
    '/users/admins',
    [
        body('firstName').trim().isLength({ min: 2, max: 60 }),
        body('lastName').trim().isLength({ min: 2, max: 60 }),
        body('userName')
            .trim()
            .matches(/^[a-z0-9._-]+$/i)
            .isLength({ min: 3, max: 50 }),
        body('email').trim().isEmail().normalizeEmail(),
        body('phone').trim().isLength({ min: 7, max: 20 }),
        body('password').isLength({ min: 8, max: 72 }),
        body('confirmPassword').custom(
            (value, { req }) => value === req.body.password,
        ),
    ],
    validateRequest,
    createAdmin,
);
router.get(
    '/users/admins/:id/edit',
    [
        param('id')
            .custom((value) => mongoose.isValidObjectId(value))
            .withMessage('El identificador del administrador no es válido.'),
    ],
    validateRequest,
    showEditAdmin,
);
router.post(
    '/users/admins/:id',
    [
        param('id')
            .custom((value) => mongoose.isValidObjectId(value))
            .withMessage('El identificador del administrador no es válido.'),
        body('firstName').trim().isLength({ min: 2, max: 60 }),
        body('lastName').trim().isLength({ min: 2, max: 60 }),
        body('userName')
            .trim()
            .matches(/^[a-z0-9._-]+$/i)
            .isLength({ min: 3, max: 50 }),
        body('email').trim().isEmail().normalizeEmail(),
        body('phone').trim().isLength({ min: 7, max: 20 }),
        body('password')
            .optional({ values: 'falsy' })
            .isLength({ min: 8, max: 72 }),
        body('confirmPassword').custom((value, { req }) => {
            if (!req.body.password) return true;
            return value === req.body.password;
        }),
    ],
    validateRequest,
    updateAdmin,
);
router.post(
    '/users/:id/status',
    [
        param('id')
            .custom((value) => mongoose.isValidObjectId(value))
            .withMessage('El identificador del usuario no es válido.'),
        body('isActive')
            .isIn(['true', 'false'])
            .withMessage('El estado solicitado no es válido.'),
    ],
    validateRequest,
    updateUserStatus,
);

module.exports = router;
