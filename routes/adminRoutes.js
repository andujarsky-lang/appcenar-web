const express = require('express');
const { USER_ROLES } = require('../constants/domain');
const {
    confirmDeleteCommerceType,
    createCommerceType,
    deleteCommerceType,
    renderCommerceTypeFormError,
    showCommerceTypes,
    showCreateCommerceType,
    showEditCommerceType,
    updateCommerceType,
} = require('../controllers/adminCommerceTypeController');
const {
    createAdmin,
    renderAdminFormError,
    renderConfigurationFormError,
    showAdmins,
    showClients,
    showCommerces,
    showConfiguration,
    showCreateAdmin,
    showDashboard,
    showDeliveries,
    showEditAdmin,
    showEditConfiguration,
    updateAdmin,
    updateItbis,
    updateUserStatus,
} = require('../controllers/adminController');
const { requireRole } = require('../middlewares/authMiddleware');
const { uploadCommerceTypeIcon } = require('../middlewares/uploadMiddleware');
const {
    validateForm,
    validateRequest,
} = require('../middlewares/validationMiddleware');
const validators = require('../validators/adminValidators');

const router = express.Router();

router.use(requireRole(USER_ROLES.ADMIN));

// Dashboard y configuración (ITBIS).
router.get('/dashboard', showDashboard);
router.get('/configuration', showConfiguration);
router.get('/configuration/edit', showEditConfiguration);
router.post(
    '/configuration/itbis',
    validators.itbis,
    validateForm(renderConfigurationFormError),
    updateItbis,
);

// Mantenimiento de tipos de comercio.
router.get('/commerce-types', showCommerceTypes);
router.get('/commerce-types/new', showCreateCommerceType);
router.post(
    '/commerce-types',
    uploadCommerceTypeIcon,
    validators.createCommerceType,
    validateForm(renderCommerceTypeFormError),
    createCommerceType,
);
router.get(
    '/commerce-types/:id/edit',
    validators.commerceTypeId,
    validateRequest,
    showEditCommerceType,
);
router.post(
    '/commerce-types/:id',
    validators.commerceTypeId,
    validateRequest,
    uploadCommerceTypeIcon,
    validators.updateCommerceType,
    validateForm(renderCommerceTypeFormError),
    updateCommerceType,
);
router.get(
    '/commerce-types/:id/delete',
    validators.commerceTypeId,
    validateRequest,
    confirmDeleteCommerceType,
);
router.post(
    '/commerce-types/:id/delete',
    validators.commerceTypeId,
    validateRequest,
    deleteCommerceType,
);

// Listados de usuarios y cambio de estado.
router.get('/users/clients', showClients);
router.get('/users/deliveries', showDeliveries);
router.get('/users/commerces', showCommerces);
router.get('/users/admins', showAdmins);
router.post(
    '/users/:id/status',
    validators.userId,
    validators.userStatus,
    validateRequest,
    updateUserStatus,
);

// Mantenimiento de administradores.
router.get('/users/admins/new', showCreateAdmin);
router.post(
    '/users/admins',
    validators.createAdmin,
    validateForm(renderAdminFormError),
    createAdmin,
);
router.get(
    '/users/admins/:id/edit',
    validators.adminId,
    validateRequest,
    showEditAdmin,
);
router.post(
    '/users/admins/:id',
    validators.adminId,
    validateRequest,
    validators.updateAdmin,
    validateForm(renderAdminFormError),
    updateAdmin,
);

module.exports = router;
