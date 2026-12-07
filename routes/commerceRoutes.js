const express = require('express');
const { USER_ROLES } = require('../constants/domain');
const {
    confirmDeleteCategory,
    createCategory,
    deleteCategory,
    renderCategoryFormError,
    showCategories,
    showCreateCategory,
    showEditCategory,
    updateCategory,
} = require('../controllers/commerceCategoryController');
const {
    assignCommerceDelivery,
    showCommerceDashboard,
    showCommerceOrderDetail,
} = require('../controllers/commerceOrderController');
const {
    confirmDeleteProduct,
    createProduct,
    deleteProduct,
    showCreateProduct,
    showEditProduct,
    showProducts,
    updateProduct,
} = require('../controllers/commerceProductController');
const {
    showCommerceProfile,
    updateCommerceProfile,
} = require('../controllers/commerceProfileController');
const { requireRole } = require('../middlewares/authMiddleware');
const {
    uploadCommerceLogo,
    uploadProductImage,
} = require('../middlewares/uploadMiddleware');
const {
    validateForm,
    validateRequest,
    validateWithFlash,
} = require('../middlewares/validationMiddleware');
const validators = require('../validators/commerceValidators');

const router = express.Router();

router.use(requireRole(USER_ROLES.COMMERCE));

// Home: pedidos recibidos.
router.get('/', (req, res) => res.redirect('/commerce/home'));
router.get('/home', showCommerceDashboard);
router.get(
    '/orders/:id',
    validators.orderId,
    validateRequest,
    showCommerceOrderDetail,
);
router.post(
    '/orders/:id/assign-delivery',
    validators.orderId,
    validateRequest,
    assignCommerceDelivery,
);

// Perfil (el logo es opcional).
router.get('/profile', showCommerceProfile);
router.post(
    '/profile',
    uploadCommerceLogo,
    validators.profileBody,
    validateWithFlash(() => '/commerce/profile'),
    updateCommerceProfile,
);

// Mantenimiento de categorías.
router.get('/categories', showCategories);
router.get('/categories/new', showCreateCategory);
router.post(
    '/categories',
    validators.categoryBody,
    validateForm(renderCategoryFormError),
    createCategory,
);
router.get(
    '/categories/:id/edit',
    validators.categoryId,
    validateRequest,
    showEditCategory,
);
router.post(
    '/categories/:id',
    validators.categoryId,
    validateRequest,
    validators.categoryBody,
    validateForm(renderCategoryFormError),
    updateCategory,
);
router.get(
    '/categories/:id/delete',
    validators.categoryId,
    validateRequest,
    confirmDeleteCategory,
);
router.post(
    '/categories/:id/delete',
    validators.categoryId,
    validateRequest,
    deleteCategory,
);

// Mantenimiento de productos (la foto es opcional solo al editar).
router.get('/products', showProducts);
router.get('/products/new', showCreateProduct);
router.post(
    '/products',
    uploadProductImage,
    validators.createProduct,
    validateWithFlash(() => '/commerce/products/new'),
    createProduct,
);
router.get(
    '/products/:id/edit',
    validators.productId,
    validateRequest,
    showEditProduct,
);
router.post(
    '/products/:id',
    validators.productId,
    validateRequest,
    uploadProductImage,
    validators.updateProduct,
    validateWithFlash((req) => `/commerce/products/${req.params.id}/edit`),
    updateProduct,
);
router.get(
    '/products/:id/delete',
    validators.productId,
    validateRequest,
    confirmDeleteProduct,
);
router.post(
    '/products/:id/delete',
    validators.productId,
    validateRequest,
    deleteProduct,
);

module.exports = router;
