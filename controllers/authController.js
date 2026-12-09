const authService = require('../services/authService');
const { listActiveCommerceTypes } = require('../services/clientCatalogService');
const { register: registerAccount } = require('../services/registrationService');
const {
    createUserSession,
    destroyUserSession,
} = require('../services/sessionService');
const { SESSION_COOKIE } = require('../middlewares/authMiddleware');
const { describeError, renderError } = require('../utils/errorView');
const { homeForRole } = require('../utils/roleHome');

const renderLogin = (res, locals = {}, status = 200) =>
    res.status(status).render('auth/login', {
        title: 'Iniciar sesión',
        ...locals,
    });

// ----- Login y logout -----

const showLogin = (req, res) => renderLogin(res);

const login = async (req, res) => {
    const { userNameOrEmail, password } = req.body;

    try {
        const result = await authService.login(userNameOrEmail, password);
        const home = homeForRole(result.user.role);

        if (!home) {
            return renderLogin(
                res,
                { error: 'Tu cuenta no tiene un rol válido para acceder.' },
                403,
            );
        }

        await createUserSession(req, result.user, result.token);

        return res.redirect(home);
    } catch (error) {
        const { status, message } = describeError(
            error,
            'No fue posible iniciar sesión. Inténtalo nuevamente.',
        );

        return renderLogin(res, { userNameOrEmail, error: message }, status);
    }
};

const logout = async (req, res) => {
    try {
        await destroyUserSession(req);
        res.clearCookie(SESSION_COOKIE);

        return res.redirect('/login');
    } catch (error) {
        return renderError(res, error, 'No fue posible cerrar tu sesión.');
    }
};

// ----- Registro -----

// Datos no sensibles del formulario (nunca contraseñas ni archivos).
const registrationFormData = (body = {}) => ({
    roleName: body.roleName || '',
    firstName: body.firstName || '',
    lastName: body.lastName || '',
    userName: body.userName || '',
    email: body.email || '',
    phone: body.phone || '',
    name: body.name || '',
    description: body.description || '',
    commerceTypeId: body.commerceTypeId || '',
    openingTime: body.openingTime || '',
    closingTime: body.closingTime || '',
});

const renderRegister = async (res, { formData, error, status = 200 }) => {
    const commerceTypes = await listActiveCommerceTypes();

    return res.status(status).render('auth/register', {
        title:
            formData.roleName === 'Commerce' ? 'Registrar comercio' : 'Crear cuenta',
        error,
        formData,
        isClientRole: formData.roleName === 'Client',
        isDeliveryRole: formData.roleName === 'Delivery',
        isCommerceRole: formData.roleName === 'Commerce',
        commerceTypes: commerceTypes.map((type) => ({
            ...type,
            selected: String(type._id) === String(formData.commerceTypeId),
        })),
    });
};

// /register?type=commerce abre el formulario listo para comercios.
const showRegister = async (req, res) => {
    try {
        return await renderRegister(res, {
            formData: registrationFormData({
                roleName: req.query.type === 'commerce' ? 'Commerce' : 'Client',
            }),
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar el registro.');
    }
};

// Vuelve a mostrar el registro con los errores de validación.
const renderRegisterError = async (req, res, message) => {
    try {
        return await renderRegister(res, {
            formData: registrationFormData(req.body),
            error: message,
            status: 400,
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar el registro.');
    }
};

const register = async (req, res) => {
    try {
        const result = await registerAccount(req.body.roleName, req.body, req.files);

        return renderLogin(
            res,
            {
                success:
                    result.message ||
                    'Registro completado. Revisa tu correo para activar tu cuenta.',
            },
            201,
        );
    } catch (error) {
        const { status, message } = describeError(
            error,
            'Ocurrió un problema al procesar tu registro. Inténtalo nuevamente.',
        );

        return renderRegisterError(req, res.status(status), message);
    }
};

// ----- Activación y recuperación de contraseña -----

const activateAccount = async (req, res) => {
    try {
        await authService.activateAccount(req.query.token);

        return renderLogin(res, {
            success: 'Tu cuenta ha sido activada. Ya puedes iniciar sesión.',
        });
    } catch (error) {
        const { status, message } = describeError(
            error,
            'No fue posible activar la cuenta. Verifica el enlace.',
        );

        return renderLogin(res, { error: message }, status);
    }
};

const showForgotPassword = (req, res) =>
    res.render('auth/forgotPassword', { title: 'Recuperar contraseña' });

const renderForgotPasswordError = (req, res, message) =>
    res.status(400).render('auth/forgotPassword', {
        title: 'Recuperar contraseña',
        error: message,
    });

const forgotPassword = async (req, res) => {
    try {
        await authService.forgotPassword(req.body.userNameOrEmail);

        return res.render('auth/forgotPassword', {
            title: 'Recuperar contraseña',
            success:
                'Si la cuenta existe, recibirás un correo para restablecer tu contraseña.',
        });
    } catch (error) {
        const { status, message } = describeError(
            error,
            'No fue posible procesar la solicitud. Inténtalo nuevamente.',
        );

        return res.status(status).render('auth/forgotPassword', {
            title: 'Recuperar contraseña',
            error: message,
        });
    }
};

const showResetPassword = (req, res) =>
    res.render('auth/resetPassword', {
        title: 'Restablecer contraseña',
        token: req.query.token,
    });

const renderResetPasswordError = (req, res, message) =>
    res.status(400).render('auth/resetPassword', {
        title: 'Restablecer contraseña',
        token: req.body.token,
        error: message,
    });

const resetPassword = async (req, res) => {
    const { token, password, confirmPassword } = req.body;

    try {
        await authService.resetPassword(token, password, confirmPassword);

        return renderLogin(res, {
            success: 'Tu contraseña ha sido restablecida. Ya puedes iniciar sesión.',
        });
    } catch (error) {
        const { message } = describeError(
            error,
            'No fue posible restablecer la contraseña.',
        );

        return renderResetPasswordError(req, res, message);
    }
};

module.exports = {
    activateAccount,
    forgotPassword,
    login,
    logout,
    register,
    renderForgotPasswordError,
    renderRegisterError,
    renderResetPasswordError,
    resetPassword,
    showForgotPassword,
    showLogin,
    showRegister,
    showResetPassword,
};
