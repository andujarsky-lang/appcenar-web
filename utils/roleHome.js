const { USER_ROLES } = require('../constants/domain');

const ROLE_HOMES = {
    [USER_ROLES.ADMIN]: '/admin/dashboard',
    [USER_ROLES.CLIENT]: '/client/home',
    [USER_ROLES.COMMERCE]: '/commerce/home',
    [USER_ROLES.DELIVERY]: '/delivery/home',
};

// Home de cada rol; null si el rol no es válido.
const homeForRole = (role) => ROLE_HOMES[role] || null;

module.exports = {
    homeForRole,
};
