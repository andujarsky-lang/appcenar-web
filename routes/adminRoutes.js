const express = require('express');
const { body, param } = require('express-validator');
const mongoose = require('mongoose');
const {
    showAdmins,
    showClients,
    showCommerces,
    showDashboard,
    showDeliveries,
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
router.get('/users/clients', showClients);
router.get('/users/deliveries', showDeliveries);
router.get('/users/commerces', showCommerces);
router.get('/users/admins', showAdmins);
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
