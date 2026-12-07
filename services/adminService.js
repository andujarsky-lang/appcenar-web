const { hashPassword } = require('../config/auth');
const { ORDER_STATUSES, USER_ROLES } = require('../constants/domain');
const {
    Commerce,
    Configuration,
    Order,
    Product,
    Role,
    User,
} = require('../models');
const AppError = require('../utils/AppError');
const { searchRegex } = require('../utils/adminPagination');

const findRoleId = async (name) => {
    const role = await Role.findOne({ name }).lean();

    if (!role) {
        throw new Error(`El rol ${name} no está inicializado.`);
    }

    return role._id;
};

const countUsersByStatus = async (roleName) => {
    const role = await findRoleId(roleName);
    const [active, inactive] = await Promise.all([
        User.countDocuments({ role, isActive: true }),
        User.countDocuments({ role, isActive: false }),
    ]);

    return { active, inactive };
};

const startOfToday = () => new Date(new Date().setHours(0, 0, 0, 0));

/** Indicadores del dashboard del administrador. */
const getDashboardMetrics = async () => {
    const [clients, deliveries, commerces, totalOrders, ordersToday, products] =
        await Promise.all([
            countUsersByStatus(USER_ROLES.CLIENT),
            countUsersByStatus(USER_ROLES.DELIVERY),
            countUsersByStatus(USER_ROLES.COMMERCE),
            Order.countDocuments({}),
            Order.countDocuments({ createdAt: { $gte: startOfToday() } }),
            Product.countDocuments({}),
        ]);

    return {
        clients,
        deliveries,
        commerces,
        orders: { total: totalOrders, today: ordersToday },
        products: { total: products },
    };
};

// ----- Configuración (ITBIS) -----

const findItbis = async () => {
    const configuration = await Configuration.findOne({ key: 'ITBIS' });

    if (!configuration) {
        throw new AppError(404, 'La configuración ITBIS no está inicializada.');
    }

    return configuration;
};

const getItbis = async () => {
    const { value, description } = await findItbis();

    return { value, description };
};

/** El nuevo ITBIS se aplica a los pedidos que se creen a partir de ahora. */
const updateItbis = async (value) => {
    const configuration = await findItbis();
    configuration.value = Number(value);
    await configuration.save();

    return configuration.value;
};

// ----- Administradores -----

const normalizeAdminFields = (data) => ({
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    identityCard: data.identityCard.trim(),
    userName: data.userName.trim().toLowerCase(),
    email: data.email.trim().toLowerCase(),
    phone: data.phone.trim(),
});

// userName y email son únicos en todo el sistema.
const assertUniqueAccount = async ({ userName, email }, excludeId) => {
    const duplicate = await User.findOne({
        $or: [{ userName }, { email }],
        ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
        .select('userName')
        .lean();

    if (duplicate) {
        throw new AppError(
            409,
            duplicate.userName === userName
                ? 'El nombre de usuario ya está registrado.'
                : 'El correo electrónico ya está registrado.',
        );
    }
};

// Ni el admin por defecto ni el admin de la sesión pueden modificarse.
const assertModifiable = (user, sessionUserId, ownAccountMessage) => {
    if (user.isDefaultAdmin) {
        throw new AppError(
            403,
            'El administrador por defecto no puede modificarse.',
        );
    }

    if (String(user._id) === String(sessionUserId)) {
        throw new AppError(403, ownAccountMessage);
    }
};

const findAdmin = async (adminId) => {
    const admin = await User.findOne({
        _id: adminId,
        role: await findRoleId(USER_ROLES.ADMIN),
    });

    if (!admin) {
        throw new AppError(404, 'El administrador solicitado no existe.');
    }

    return admin;
};

/** Administrador que el admin de la sesión puede editar. */
const getEditableAdmin = async (adminId, sessionUserId) => {
    const admin = await findAdmin(adminId);
    assertModifiable(admin, sessionUserId, 'No puedes editar tu propia cuenta.');

    return admin.toObject();
};

const createAdmin = async (data) => {
    const fields = normalizeAdminFields(data);
    await assertUniqueAccount(fields);

    return User.create({
        ...fields,
        passwordHash: await hashPassword(data.password),
        role: await findRoleId(USER_ROLES.ADMIN),
        isActive: true,
    });
};

/** La contraseña solo cambia si se envía una nueva. */
const updateAdmin = async (adminId, data, sessionUserId) => {
    const admin = await findAdmin(adminId);
    assertModifiable(admin, sessionUserId, 'No puedes editar tu propia cuenta.');

    const fields = normalizeAdminFields(data);
    await assertUniqueAccount(fields, admin._id);
    Object.assign(admin, fields);

    if (data.password) {
        admin.passwordHash = await hashPassword(data.password);
    }

    await admin.save();

    return admin;
};

// ----- Listados de usuarios -----

const countOrdersBy = async (field, ids, extraMatch = {}) => {
    if (ids.length === 0) {
        return new Map();
    }

    const counts = await Order.aggregate([
        { $match: { [field]: { $in: ids }, ...extraMatch } },
        { $group: { _id: `$${field}`, total: { $sum: 1 } } },
    ]);

    return new Map(counts.map((item) => [String(item._id), item.total]));
};

const buildUserFilter = async (roleName, query) => {
    const filter = { role: await findRoleId(roleName) };
    const search = searchRegex(query.search);

    if (query.status !== 'all') {
        filter.isActive = query.status === 'active';
    }

    if (search) {
        filter.$or = [
            { firstName: search },
            { lastName: search },
            { userName: search },
            { email: search },
            { phone: search },
            { identityCard: search },
        ];

        if (roleName === USER_ROLES.COMMERCE) {
            filter.$or.push({
                _id: {
                    $in: await Commerce.find({ name: search }).distinct('user'),
                },
            });
        }
    }

    return filter;
};

// Cantidad de pedidos de cada fila: del cliente, entregados por el
// delivery o recibidos por el comercio.
const orderCountsFor = async (roleName, users, commerceByUser) => {
    const userIds = users.map((user) => user._id);

    if (roleName === USER_ROLES.CLIENT) {
        return countOrdersBy('client', userIds);
    }

    if (roleName === USER_ROLES.DELIVERY) {
        return countOrdersBy('delivery', userIds, {
            status: ORDER_STATUSES.COMPLETED,
        });
    }

    if (roleName === USER_ROLES.COMMERCE) {
        const commerceCounts = await countOrdersBy(
            'commerce',
            [...commerceByUser.values()].map((commerce) => commerce._id),
        );

        return new Map(
            [...commerceByUser.entries()].map(([userId, commerce]) => [
                userId,
                commerceCounts.get(String(commerce._id)) || 0,
            ]),
        );
    }

    return new Map();
};

/**
 * Listado paginado de usuarios de un rol con búsqueda, filtro por estado y
 * ordenamiento. Cada fila incluye su comercio (si aplica) y sus pedidos.
 */
const listUsers = async (roleName, query) => {
    const filter = await buildUserFilter(roleName, query);
    const totalItems = await User.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(totalItems / query.pageSize));
    const page = Math.min(query.page, totalPages);
    const users = await User.find(filter)
        .sort({ [query.sortBy]: query.sortDirection === 'asc' ? 1 : -1 })
        .skip((page - 1) * query.pageSize)
        .limit(query.pageSize)
        .lean();
    const commerces =
        roleName === USER_ROLES.COMMERCE
            ? await Commerce.find({
                  user: { $in: users.map((user) => user._id) },
              }).lean()
            : [];
    const commerceByUser = new Map(
        commerces.map((commerce) => [String(commerce.user), commerce]),
    );
    const orderCounts = await orderCountsFor(roleName, users, commerceByUser);

    return {
        page,
        totalItems,
        rows: users.map((user) => ({
            user,
            commerce: commerceByUser.get(String(user._id)) || null,
            orderCount: orderCounts.get(String(user._id)) || 0,
        })),
    };
};

/**
 * Activa o inactiva un usuario. Un delivery inactivo no recibe pedidos; al
 * reactivarlo vuelve a estar disponible si no tiene un pedido en proceso.
 */
const updateUserStatus = async (userId, isActive, sessionUserId) => {
    const user = await User.findById(userId).populate('role', 'name');

    if (!user) {
        throw new AppError(404, 'El usuario no existe.');
    }

    assertModifiable(user, sessionUserId, 'No puedes cambiar tu propio estado.');

    user.isActive = isActive;

    if (user.role?.name === USER_ROLES.DELIVERY) {
        const hasOrderInProgress = await Order.exists({
            delivery: user._id,
            status: ORDER_STATUSES.IN_PROGRESS,
        });
        user.isAvailable = isActive && !hasOrderInProgress;
    }

    await user.save();

    return user;
};

module.exports = {
    createAdmin,
    getDashboardMetrics,
    getEditableAdmin,
    getItbis,
    listUsers,
    updateAdmin,
    updateItbis,
    updateUserStatus,
};
