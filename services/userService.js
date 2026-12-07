const { User } = require('../models');

// Rol y estado actuales del usuario de la sesión.
const findSessionAccount = async (userId) => {
    const user = await User.findById(userId)
        .select('isActive role')
        .populate('role', 'name')
        .lean();

    return user
        ? { isActive: user.isActive, roleName: user.role?.name }
        : null;
};

module.exports = {
    findSessionAccount,
};
