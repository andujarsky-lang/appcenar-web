const express = require('express');
const router = express.Router();

const { requireRole } = require('../middlewares/authMiddleware');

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
    showAddresses,
    showCreateAddress,
    createAddress,
    showEditAddress,
    updateAddress,
    deleteAddress,
} = require('../controllers/clientAddressController');

const {
    showCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
} = require('../controllers/clientCartController');

const {
    showCheckout,
    createOrder,
    showOrders,
    showOrderDetail,
} = require('../controllers/clientOrderController');

const {
    showProfile,
    updateProfile,
} = require('../controllers/clientProfileController');

const { uploadProfileImage } = require('../middlewares/uploadMiddleware');
// ==========================================
// INICIO DEL CLIENTE
// ==========================================

router.get(
    '/home',
    requireRole('Client'),
    showClientHome
);

// ==========================================
// PERFIL DEL CLIENTE
// ==========================================

// Mostrar perfil.
router.get(
    '/profile',
    requireRole('Client'),
    showProfile
);

// Procesar actualización del perfil.
router.post(
    '/profile',
    requireRole('Client'),
    uploadProfileImage,
    updateProfile
);
// ==========================================
// CATÁLOGO DE COMERCIOS
// ==========================================

router.get(
    '/commerce-types/:commerceTypeId',
    requireRole('Client'),
    showCommercesByType
);


// ==========================================
// PRODUCTOS DE UN COMERCIO
// ==========================================

router.get(
    '/commerces/:commerceId/products',
    requireRole('Client'),
    showProductsByCommerce
);


// ==========================================
// FAVORITOS
// ==========================================

// Consultar favoritos.
router.get(
    '/favorites',
    requireRole('Client'),
    showFavorites
);

// Agregar favorito.
router.post(
    '/favorites/:commerceId',
    requireRole('Client'),
    addFavorite
);

// Eliminar favorito.
router.post(
    '/favorites/:commerceId/remove',
    requireRole('Client'),
    removeFavorite
);


// ==========================================
// DIRECCIONES
// ==========================================

// Consultar direcciones.
router.get(
    '/addresses',
    requireRole('Client'),
    showAddresses
);

// Mostrar formulario de creación.
router.get(
    '/addresses/new',
    requireRole('Client'),
    showCreateAddress
);

// Crear dirección.
router.post(
    '/addresses',
    requireRole('Client'),
    createAddress
);

// Mostrar formulario de edición.
router.get(
    '/addresses/:addressId/edit',
    requireRole('Client'),
    showEditAddress
);

// Actualizar dirección.
router.post(
    '/addresses/:addressId/edit',
    requireRole('Client'),
    updateAddress
);

// Eliminar dirección.
router.post(
    '/addresses/:addressId/delete',
    requireRole('Client'),
    deleteAddress
);


// ==========================================
// CARRITO
// ==========================================

// Consultar carrito.
router.get(
    '/cart',
    requireRole('Client'),
    showCart
);

// Agregar producto.
router.post(
    '/cart/add/:productId',
    requireRole('Client'),
    addToCart
);

// Actualizar cantidad.
router.post(
    '/cart/update/:productId',
    requireRole('Client'),
    updateCartItem
);

// Eliminar producto.
router.post(
    '/cart/remove/:productId',
    requireRole('Client'),
    removeCartItem
);

// Vaciar carrito.
router.post(
    '/cart/clear',
    requireRole('Client'),
    clearCart
);


// ==========================================
// PEDIDOS
// ==========================================

// Mostrar pantalla de confirmación.
router.get(
    '/checkout',
    requireRole('Client'),
    showCheckout
);

// Crear pedido.
router.post(
    '/orders',
    requireRole('Client'),
    createOrder
);

// Consultar historial de pedidos.
router.get(
    '/orders',
    requireRole('Client'),
    showOrders
);

// Consultar detalle de un pedido.
router.get(
    '/orders/:orderId',
    requireRole('Client'),
    showOrderDetail
);


module.exports = router;