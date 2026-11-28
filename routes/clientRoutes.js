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

// Inicio del cliente.
router.get(
    '/home',
    requireRole('Client'),
    showClientHome
);

// Comercios por tipo.
router.get(
    '/commerce-types/:commerceTypeId',
    requireRole('Client'),
    showCommercesByType
);

// Productos de un comercio.
router.get(
    '/commerces/:commerceId/products',
    requireRole('Client'),
    showProductsByCommerce
);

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

module.exports = router;