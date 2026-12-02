const router = require('express').Router();

const {
    showCommerceProfile,
    updateCommerceProfile,
} = require('../controllers/commerceProfileController');

const {
    showCategories,
    showCreateCategory,
    createCategory,
    showEditCategory,
    updateCategory,
    deleteCategory,
} = require('../controllers/commerceCategoryController');

const { requireRole } = require('../middlewares/authMiddleware');
const { uploadCommerceLogo } = require('../middlewares/uploadMiddleware');

router.use(requireRole('Commerce'));

// Perfil del comercio.
router.get('/profile', showCommerceProfile);
router.post('/profile', uploadCommerceLogo, updateCommerceProfile);

// Mantenimiento de categorías.
router.get('/categories', showCategories);
router.get('/categories/new', showCreateCategory);
router.post('/categories', createCategory);
router.get('/categories/:id/edit', showEditCategory);
router.post('/categories/:id', updateCategory);
router.post('/categories/:id/delete', deleteCategory);

module.exports = router;