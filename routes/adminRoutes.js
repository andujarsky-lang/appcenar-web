const express = require('express');
const { body, param } = require('express-validator');
const mongoose = require('mongoose');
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
