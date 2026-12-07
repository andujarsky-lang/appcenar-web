const express = require('express');
const { USER_ROLES } = require('../constants/domain');
const {
    showDeliveryDashboard,
} = require('../controllers/deliveryDashboardController');
const {
    completeDelivery,
    showDeliveryOrderDetail,
    showDeliveryOrders,
} = require('../controllers/deliveryOrderController');
const {
    showDeliveryProfile,
    updateDeliveryProfile,
} = require('../controllers/deliveryProfileController');
const { requireRole } = require('../middlewares/authMiddleware');
const { uploadProfileImage } = require('../middlewares/uploadMiddleware');
const {
    validateRequest,
    validateWithFlash,
} = require('../middlewares/validationMiddleware');
const { profileBody } = require('../validators/clientValidators');
const { mongoIdParam } = require('../validators/commonValidators');

const router = express.Router();
const orderId = mongoIdParam('id', 'La entrega no es válida.');

router.use(requireRole(USER_ROLES.DELIVERY));

router.get('/home', showDeliveryDashboard);
router.get('/orders', showDeliveryOrders);
router.get('/orders/:id', orderId, validateRequest, showDeliveryOrderDetail);
router.post(
    '/orders/:id/complete',
    orderId,
    validateRequest,
    completeDelivery,
);

// Perfil: todos los campos son requeridos excepto la foto.
router.get('/profile', showDeliveryProfile);
router.post(
    '/profile',
    uploadProfileImage,
    profileBody,
    validateWithFlash(() => '/delivery/profile'),
    updateDeliveryProfile,
);

module.exports = router;
