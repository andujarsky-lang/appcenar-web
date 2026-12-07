const express = require('express');
const { USER_ROLES } = require('../constants/domain');
const { showClientHome } = require('../controllers/clientController');
const {
    showCommercesByType,
} = require('../controllers/clientCatalogController');
const {
    showProductsByCommerce,
} = require('../controllers/clientProductController');
const {
    addFavorite,
    removeFavorite,
    showFavorites,
} = require('../controllers/clientFavoriteController');
const {
    confirmDeleteAddress,
    createAddress,
    deleteAddress,
    renderAddressFormError,
    showAddresses,
    showCreateAddress,
    showEditAddress,
    updateAddress,
} = require('../controllers/clientAddressController');
const {
    addToCart,
    clearCart,
    removeCartItem,
    showCart,
} = require('../controllers/clientCartController');
const {
    createOrder,
    showCheckout,
    showOrderDetail,
    showOrders,
} = require('../controllers/clientOrderController');
const {
    showProfile,
    updateProfile,
} = require('../controllers/clientProfileController');
const { requireRole } = require('../middlewares/authMiddleware');
const { uploadProfileImage } = require('../middlewares/uploadMiddleware');
const {
    validateForm,
    validateRequest,
    validateWithFlash,
} = require('../middlewares/validationMiddleware');
const validators = require('../validators/clientValidators');

const router = express.Router();

router.use(requireRole(USER_ROLES.CLIENT));

// Home y perfil.
router.get('/home', showClientHome);
router.get('/profile', showProfile);
router.post(
    '/profile',
    uploadProfileImage,
    validators.profileBody,
    validateWithFlash(() => '/client/profile'),
    updateProfile,
);

// Catálogo: comercios por tipo y productos de un comercio.
router.get(
    '/commerce-types/:commerceTypeId',
    validators.commerceTypeId,
    validateRequest,
    showCommercesByType,
);
router.get(
    '/commerces/:commerceId/products',
    validators.commerceId,
    validateRequest,
    showProductsByCommerce,
);

// Favoritos.
router.get('/favorites', showFavorites);
router.post(
    '/favorites/:commerceId',
    validators.commerceId,
    validateRequest,
    addFavorite,
);
router.post(
    '/favorites/:commerceId/remove',
    validators.commerceId,
    validateRequest,
    removeFavorite,
);

// Direcciones.
router.get('/addresses', showAddresses);
router.get('/addresses/new', showCreateAddress);
router.post(
    '/addresses',
    validators.addressBody,
    validateForm(renderAddressFormError),
    createAddress,
);
router.get(
    '/addresses/:addressId/edit',
    validators.addressId,
    validateRequest,
    showEditAddress,
);
router.post(
    '/addresses/:addressId/edit',
    validators.addressId,
    validateRequest,
    validators.addressBody,
    validateForm(renderAddressFormError),
    updateAddress,
);
router.get(
    '/addresses/:addressId/delete',
    validators.addressId,
    validateRequest,
    confirmDeleteAddress,
);
router.post(
    '/addresses/:addressId/delete',
    validators.addressId,
    validateRequest,
    deleteAddress,
);

// Pedido en curso (carrito en sesión).
router.get('/cart', showCart);
router.post(
    '/cart/add/:productId',
    validators.addToCart,
    validateRequest,
    addToCart,
);
router.post(
    '/cart/remove/:productId',
    validators.productId,
    validateRequest,
    removeCartItem,
);
router.post('/cart/clear', clearCart);

// Pedidos.
router.get('/checkout', showCheckout);
router.post(
    '/orders',
    validators.createOrder,
    validateWithFlash(() => '/client/checkout'),
    createOrder,
);
router.get('/orders', showOrders);
router.get(
    '/orders/:orderId',
    validators.orderId,
    validateRequest,
    showOrderDetail,
);

module.exports = router;
