const { USER_ROLES } = require('../constants/domain');
const { paginationView } = require('../utils/adminPagination');
const { buildImageUrl } = require('../utils/imageUrl');
const { activeStatus } = require('./formatters');

const LIST_PAGES = {
    [USER_ROLES.CLIENT]: { title: 'Clientes', baseUrl: '/admin/users/clients' },
    [USER_ROLES.DELIVERY]: {
        title: 'Repartidores',
        baseUrl: '/admin/users/deliveries',
    },
    [USER_ROLES.COMMERCE]: {
        title: 'Comercios',
        baseUrl: '/admin/users/commerces',
    },
    [USER_ROLES.ADMIN]: {
        title: 'Administradores',
        baseUrl: '/admin/users/admins',
    },
};

// Valores del formulario de administrador (nunca incluye contraseñas).
const toAdminForm = (user = {}) => ({
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    identityCard: user.identityCard || '',
    userName: user.userName || '',
    email: user.email || '',
    phone: user.phone || '',
});

const toAdminFormView = ({ adminId, values, error }) => {
    const isCreate = !adminId;
    const title = isCreate ? 'Crear administrador' : 'Editar administrador';

    return {
        title,
        pageTitle: title,
        formAction: isCreate
            ? '/admin/users/admins'
            : `/admin/users/admins/${adminId}`,
        submitLabel: isCreate ? 'Crear administrador' : 'Guardar cambios',
        isCreate,
        admin: toAdminForm(values),
        error,
    };
};

const toUserRow = ({ user, commerce, orderCount }, sessionUserId) => {
    const isProtected =
        user.isDefaultAdmin || String(user._id) === String(sessionUserId);

    return {
        id: String(user._id),
        displayName:
            commerce?.name ||
            [user.firstName, user.lastName].filter(Boolean).join(' ') ||
            user.userName,
        userName: user.userName,
        email: user.email,
        phone: user.phone || '—',
        identityCard: user.identityCard || '—',
        image: buildImageUrl(commerce?.logo || user.profileImage),
        openingTime: commerce?.openingTime,
        closingTime: commerce?.closingTime,
        orderCount,
        isActive: user.isActive,
        ...activeStatus(user.isActive),
        protectedUser: isProtected,
        protectedReason: user.isDefaultAdmin
            ? 'El administrador por defecto no puede modificarse.'
            : 'No puedes cambiar tu propio estado.',
    };
};

/** Datos de la vista admin/users para cualquier rol. */
const toUserListView = ({ roleName, query, result, sessionUserId, flash }) => {
    const { title, baseUrl } = LIST_PAGES[roleName];
    const users = result.rows.map((row) => toUserRow(row, sessionUserId));

    return {
        title,
        pageTitle: title,
        roleName,
        isAdminList: roleName === USER_ROLES.ADMIN,
        isCommerceList: roleName === USER_ROLES.COMMERCE,
        showOrderCount: roleName !== USER_ROLES.ADMIN,
        orderCountLabel:
            roleName === USER_ROLES.DELIVERY ? 'Entregas completadas' : 'Pedidos',
        users,
        hasUsers: users.length > 0,
        filters: {
            ...query,
            statusAll: query.status === 'all',
            statusActive: query.status === 'active',
            statusInactive: query.status === 'inactive',
            sortCreatedAt: query.sortBy === 'createdAt',
            sortUserName: query.sortBy === 'userName',
            sortEmail: query.sortBy === 'email',
            directionAsc: query.sortDirection === 'asc',
            directionDesc: query.sortDirection === 'desc',
        },
        pagination: paginationView({
            baseUrl,
            page: result.page,
            pageSize: query.pageSize,
            totalItems: result.totalItems,
            query: {
                search: query.search,
                status: query.status,
                sortBy: query.sortBy,
                sortDirection: query.sortDirection,
            },
        }),
        ...flash,
    };
};

// Mensaje informativo que llega por la URL tras una acción.
const flashFromQuery = (query) => ({
    message: query.message,
    messageType: query.result === 'error' ? 'danger' : 'success',
});

module.exports = {
    flashFromQuery,
    toAdminFormView,
    toUserListView,
};
