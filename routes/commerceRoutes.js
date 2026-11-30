const router = require('express').Router();

const {
    showCommerceProfile,
    updateCommerceProfile,
} = require('../controllers/commerceProfileController');

const { requireRole } = require('../middlewares/authMiddleware');
const { uploadCommerceLogo } = require('../middlewares/uploadMiddleware');

router.use(requireRole('Commerce'));

router.get('/profile', showCommerceProfile);
router.post('/profile', uploadCommerceLogo, updateCommerceProfile);

module.exports = router;