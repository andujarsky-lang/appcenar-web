const {
    Commerce,
    Order,
    Product,
    Role,
    User,
} = require('../models');
const {
    ORDER_STATUSES,
    USER_ROLES,
} = require('../constants/domain');
const {
    adminListQuery,
    escapeRegex,
    paginationView,
} = require('../utils/adminPagination');

const roleId = async (name) => {
    const role = await Role.findOne({ name }).lean();

    if (!role) {
        throw new Error(`El rol ${name} no está inicializado.`);
    }

    return role._id;
};

const countStatuses = async (name) => {
    const role = await roleId(name);
    const [active, inactive] = await Promise.all([
        User.countDocuments({ role, isActive: true }),
        User.countDocuments({ role, isActive: false }),
    ]);

    return { active, inactive };
};

const renderFailure = (res, error, message) => {
    console.error(message, error);

    return res.status(500).render('error', {
        title: 'Error',
        message,
    });
};

const showDashboard = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const [
            clients,
            deliveries,
            commerces,
            totalOrders,
            ordersToday,
            totalProducts,
        ] = await Promise.all([
            countStatuses(USER_ROLES.CLIENT),
            countStatuses(USER_ROLES.DELIVERY),
            countStatuses(USER_ROLES.COMMERCE),
            Order.countDocuments({}),
            Order.countDocuments({ createdAt: { $gte: today } }),
            Product.countDocuments({}),
        ]);

        return res.render('admin/dashboard', {
            title: 'Panel administrativo',
            metrics: {
                clients,
                deliveries,
                commerces,
                orders: { total: totalOrders, today: ordersToday },
                products: { total: totalProducts },
            },
        });
    } catch (error) {
        return renderFailure(
            res,
            error,
            'No fue posible cargar el panel administrativo.',
        );
    }
};

const orderCounts = async (roleName, userIds, commerceByUser) => {
    if (userIds.length === 0) {
        return new Map();
    }

    let match;
    let groupField;

    if (roleName === USER_ROLES.CLIENT) {
        match = { client: { $in: userIds } };
        groupField = '$client';
    } else if (roleName === USER_ROLES.DELIVERY) {
        match = {
            delivery: { $in: userIds },
            status: ORDER_STATUSES.COMPLETED,
        };
        groupField = '$delivery';
    } else if (roleName === USER_ROLES.COMMERCE) {
        const commerceIds = [...commerceByUser.values()].map(
            (commerce) => commerce._id,
        );
        match = { commerce: { $in: commerceIds } };
        groupField = '$commerce';
    } else {
        return new Map();
    }

    const counts = await Order.aggregate([
        { $match: match },
        { $group: { _id: groupField, total: { $sum: 1 } } },
    ]);

    return new Map(
        counts.map((item) => [item._id.toString(), item.total]),
    );
};

const showUsers = (roleName, pageTitle, baseUrl) => async (req, res) => {
    try {
        const query = adminListQuery(req.query);
        const role = await roleId(roleName);
        const filter = { role };

        if (query.status !== 'all') {
            filter.isActive = query.status === 'active';
        }

        if (query.search) {
            const search = new RegExp(escapeRegex(query.search), 'i');
            const fields = [
                { firstName: search },
                { lastName: search },
                { userName: search },
                { email: search },
                { phone: search },
            ];

            if (roleName === USER_ROLES.COMMERCE) {
                const commerceUserIds = await Commerce.find({
                    name: search,
                }).distinct('user');
                fields.push({ _id: { $in: commerceUserIds } });
            }

            filter.$or = fields;
        }

        const sort = {
            [query.sortBy]: query.sortDirection === 'asc' ? 1 : -1,
        };
        const totalItems = await User.countDocuments(filter);
        const totalPages = Math.max(
            1,
            Math.ceil(totalItems / query.pageSize),
        );
        const currentPage = Math.min(query.page, totalPages);
        const users = await User.find(filter)
            .sort(sort)
            .skip((currentPage - 1) * query.pageSize)
            .limit(query.pageSize)
            .lean();
        const userIds = users.map((user) => user._id);
        const commerceRecords =
            roleName === USER_ROLES.COMMERCE
                ? await Commerce.find({ user: { $in: userIds } }).lean()
                : [];
        const commerceByUser = new Map(
            commerceRecords.map((commerce) => [
                commerce.user.toString(),
                commerce,
            ]),
        );
        const counts = await orderCounts(
            roleName,
            userIds,
            commerceByUser,
        );
        const sessionUserId = String(req.session.user.id);
        const rows = users.map((user) => {
            const commerce = commerceByUser.get(user._id.toString());
            const countKey =
                roleName === USER_ROLES.COMMERCE
                    ? commerce?._id.toString()
                    : user._id.toString();
            const protectedUser =
                user.isDefaultAdmin ||
                user._id.toString() === sessionUserId;

            return {
                id: user._id.toString(),
                displayName:
                    commerce?.name ||
                    [user.firstName, user.lastName]
                        .filter(Boolean)
                        .join(' ') ||
                    user.userName,
                userName: user.userName,
                email: user.email,
                phone: user.phone || '—',
                image: commerce?.logo || user.profileImage,
                openingTime: commerce?.openingTime,
                closingTime: commerce?.closingTime,
                orderCount: counts.get(countKey) || 0,
                isActive: user.isActive,
                statusLabel: user.isActive ? 'Activo' : 'Inactivo',
                statusClass: user.isActive ? 'success' : 'secondary',
                nextStatus: user.isActive ? 'false' : 'true',
                actionLabel: user.isActive ? 'Inactivar' : 'Activar',
                actionClass: user.isActive ? 'outline-danger' : 'success',
                protectedUser,
                protectedReason: user.isDefaultAdmin
                    ? 'El administrador por defecto no puede modificarse.'
                    : 'No puedes cambiar tu propio estado.',
            };
        });

        return res.render('admin/users', {
            title: pageTitle,
            pageTitle,
            roleName,
            isCommerceList: roleName === USER_ROLES.COMMERCE,
            showOrderCount: roleName !== USER_ROLES.ADMIN,
            orderCountLabel:
                roleName === USER_ROLES.DELIVERY
                    ? 'Entregas completadas'
                    : 'Pedidos',
            users: rows,
            hasUsers: rows.length > 0,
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
                page: currentPage,
                pageSize: query.pageSize,
                totalItems,
                query: {
                    search: query.search,
                    status: query.status,
                    sortBy: query.sortBy,
                    sortDirection: query.sortDirection,
                },
            }),
            message: req.query.message,
            messageType:
                req.query.result === 'error' ? 'danger' : 'success',
        });
    } catch (error) {
        return renderFailure(
            res,
            error,
            `No fue posible cargar ${pageTitle.toLowerCase()}.`,
        );
    }
};

const updateUserStatus = async (req, res) => {
    const fallbackUrl = '/admin/dashboard';
    const returnTo =
        typeof req.body.returnTo === 'string' &&
        req.body.returnTo.startsWith('/admin/users/')
            ? req.body.returnTo
            : fallbackUrl;

    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.redirect(
                `${returnTo}?result=error&message=${encodeURIComponent(
                    'El usuario no existe.',
                )}`,
            );
        }

        if (
            user.isDefaultAdmin ||
            user._id.toString() === String(req.session.user.id)
        ) {
            return res.status(403).render('error', {
                title: 'Acción no permitida',
                message: user.isDefaultAdmin
                    ? 'El administrador por defecto no puede modificarse.'
                    : 'No puedes cambiar tu propio estado.',
            });
        }

        user.isActive = req.body.isActive === 'true';
        if (!user.isActive) {
            user.isAvailable = false;
        }
        await user.save();

        return res.redirect(
            `${returnTo}?message=${encodeURIComponent(
                `El estado de ${user.userName} fue actualizado.`,
            )}`,
        );
    } catch (error) {
        return renderFailure(
            res,
            error,
            'No fue posible actualizar el estado del usuario.',
        );
    }
};

module.exports = {
    showAdmins: showUsers(
        USER_ROLES.ADMIN,
        'Administradores',
        '/admin/users/admins',
    ),
    showClients: showUsers(
        USER_ROLES.CLIENT,
        'Clientes',
        '/admin/users/clients',
    ),
    showCommerces: showUsers(
        USER_ROLES.COMMERCE,
        'Comercios',
        '/admin/users/commerces',
    ),
    showDashboard,
    showDeliveries: showUsers(
        USER_ROLES.DELIVERY,
        'Repartidores',
        '/admin/users/deliveries',
    ),
    updateUserStatus,
};
