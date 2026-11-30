const router = require('express').Router();

const {
    showDeliveryProfile,
    updateDeliveryProfile,
} = require('../controllers/deliveryProfileController');

const { requireRole } = require('../middlewares/authMiddleware');
const { uploadProfileImage } = require('../middlewares/uploadMiddleware');

router.use(requireRole('Delivery'));

router.get('/profile', showDeliveryProfile);
router.post('/profile', uploadProfileImage, updateDeliveryProfile);

module.exports = router;