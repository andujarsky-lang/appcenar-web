const router = require('express').Router();

const {
    showDeliveryProfile,
    updateDeliveryProfile,
} = require('../controllers/deliveryProfileController');

const {
    showDeliveryDashboard,
} = require('../controllers/deliveryDashboardController');

const {
    showDeliveryOrders,
    showDeliveryOrderDetail,
    completeDelivery,
} = require('../controllers/deliveryOrderController');

const { requireRole } = require('../middlewares/authMiddleware');
const { uploadProfileImage } = require('../middlewares/uploadMiddleware');

router.use(requireRole('Delivery'));

// Dashboard principal.
router.get('/home', showDeliveryDashboard);

// Listado de entregas.
router.get('/orders', showDeliveryOrders);

// Detalle de una entrega.
router.get('/orders/:id', showDeliveryOrderDetail);

// Completar una entrega.
router.post('/orders/:id/complete', completeDelivery);

// Perfil del repartidor.
router.get('/profile', showDeliveryProfile);
router.post('/profile', uploadProfileImage, updateDeliveryProfile);

module.exports = router;