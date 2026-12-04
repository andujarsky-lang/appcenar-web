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

const {
    showProducts,
    showCreateProduct,
    createProduct,
    showEditProduct,
    updateProduct,
    deleteProduct,
} = require('../controllers/commerceProductController');

const {
    showCommerceDashboard,
    showCommerceOrderDetail,
    assignCommerceDelivery,
} = require('../controllers/commerceOrderController');

const { requireRole } = require('../middlewares/authMiddleware');

const {
    uploadCommerceLogo,
    uploadProductImage,
} = require('../middlewares/uploadMiddleware');

// Todas las rutas requieren un usuario con rol Commerce.
router.use(requireRole('Commerce'));

// Inicio del comercio: listado de pedidos.
router.get('/home', showCommerceDashboard);
router.get('/', (req, res) => res.redirect('/commerce/home'));

// Pedidos: detalle y asignación de repartidor.
router.get('/orders/:id', showCommerceOrderDetail);
router.post('/orders/:id/assign-delivery', assignCommerceDelivery);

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

// Mantenimiento de productos.
router.get('/products', showProducts);
router.get('/products/new', showCreateProduct);
router.post('/products', uploadProductImage, createProduct);
router.get('/products/:id/edit', showEditProduct);
router.post('/products/:id', uploadProductImage, updateProduct);
router.post('/products/:id/delete', deleteProduct);

module.exports = router;
