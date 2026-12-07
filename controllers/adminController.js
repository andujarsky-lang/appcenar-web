const { USER_ROLES } = require('../constants/domain');
const {
    flashFromQuery,
    toAdminFormView,
    toUserListView,
} = require('../presenters/adminPresenter');
const adminService = require('../services/adminService');
const { adminListQuery } = require('../utils/adminPagination');
const { describeError, renderError } = require('../utils/errorView');
const { sessionUserId } = require('../utils/sessionUser');

const withMessage = (url, message, isError = false) =>
    `${url}?${new URLSearchParams({
        message,
        ...(isError ? { result: 'error' } : {}),
    })}`;

const renderAdminForm = (res, view, status = 200) =>
    res.status(status).render('admin/admin-form', toAdminFormView(view));

// Vuelve a mostrar el formulario de administrador con los errores.
const renderAdminFormError = (req, res, message) =>
    renderAdminForm(
        res,
        { adminId: req.params.id, values: req.body, error: message },
        400,
    );

const showDashboard = async (req, res) => {
    try {
        return res.render('admin/dashboard', {
            title: 'Panel administrativo',
            metrics: await adminService.getDashboardMetrics(),
        });
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible cargar el panel administrativo.',
        );
    }
};

const showConfiguration = async (req, res) => {
    try {
        const itbis = await adminService.getItbis();

        return res.render('admin/configuration', {
            title: 'Configuración',
            itbis: itbis.value,
            description: itbis.description,
            message: req.query.message,
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar la configuración.');
    }
};

const showEditConfiguration = async (req, res) => {
    try {
        const itbis = await adminService.getItbis();

        return res.render('admin/configuration-form', {
            title: 'Editar configuración',
            itbis: itbis.value,
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar la configuración.');
    }
};

// Vuelve a mostrar el formulario cuando el ITBIS no es válido.
const renderConfigurationFormError = (req, res, message) =>
    res.status(400).render('admin/configuration-form', {
        title: 'Editar configuración',
        itbis: req.body.value,
        error: message,
    });

const updateItbis = async (req, res) => {
    try {
        const value = await adminService.updateItbis(req.body.value);

        return res.redirect(
            withMessage(
                '/admin/configuration',
                `El ITBIS fue actualizado a ${value}%. Los pedidos nuevos usarán este valor.`,
            ),
        );
    } catch (error) {
        return renderError(res, error, 'No fue posible actualizar el ITBIS.');
    }
};

const showCreateAdmin = (req, res) => renderAdminForm(res, {});

const showEditAdmin = async (req, res) => {
    try {
        const admin = await adminService.getEditableAdmin(
            req.params.id,
            sessionUserId(req),
        );

        return renderAdminForm(res, { adminId: req.params.id, values: admin });
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible cargar el administrador.',
            'Acción no permitida',
        );
    }
};

// Errores de negocio (duplicados, permisos) se muestran en el formulario.
const saveAdmin = (save, successMessage) => async (req, res) => {
    try {
        const admin = await save(req);

        return res.redirect(
            withMessage('/admin/users/admins', successMessage(admin)),
        );
    } catch (error) {
        const { status, message } = describeError(
            error,
            'No fue posible guardar el administrador.',
        );

        return renderAdminForm(
            res,
            { adminId: req.params.id, values: req.body, error: message },
            status,
        );
    }
};

const createAdmin = saveAdmin(
    (req) => adminService.createAdmin(req.body),
    (admin) => `El administrador ${admin.userName} fue creado.`,
);

const updateAdmin = saveAdmin(
    (req) =>
        adminService.updateAdmin(req.params.id, req.body, sessionUserId(req)),
    (admin) => `El administrador ${admin.userName} fue actualizado.`,
);

const showUsers = (roleName) => async (req, res) => {
    try {
        const query = adminListQuery(req.query);
        const result = await adminService.listUsers(roleName, query);

        return res.render(
            'admin/users',
            toUserListView({
                roleName,
                query,
                result,
                sessionUserId: sessionUserId(req),
                flash: flashFromQuery(req.query),
            }),
        );
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar el listado.');
    }
};

// Solo se permite volver a los listados administrativos.
const safeReturnPath = (returnTo) =>
    typeof returnTo === 'string' && returnTo.startsWith('/admin/users/')
        ? returnTo
        : '/admin/dashboard';

const updateUserStatus = async (req, res) => {
    const returnTo = safeReturnPath(req.body.returnTo);

    try {
        const user = await adminService.updateUserStatus(
            req.params.id,
            req.body.isActive === 'true',
            sessionUserId(req),
        );

        return res.redirect(
            withMessage(returnTo, `El estado de ${user.userName} fue actualizado.`),
        );
    } catch (error) {
        const { message } = describeError(
            error,
            'No fue posible actualizar el estado del usuario.',
        );

        return res.redirect(withMessage(returnTo, message, true));
    }
};

module.exports = {
    createAdmin,
    renderAdminFormError,
    showAdmins: showUsers(USER_ROLES.ADMIN),
    showClients: showUsers(USER_ROLES.CLIENT),
    showCommerces: showUsers(USER_ROLES.COMMERCE),
    showConfiguration,
    showCreateAdmin,
    renderConfigurationFormError,
    showDashboard,
    showDeliveries: showUsers(USER_ROLES.DELIVERY),
    showEditAdmin,
    showEditConfiguration,
    updateAdmin,
    updateItbis,
    updateUserStatus,
};
