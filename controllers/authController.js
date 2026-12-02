const {
  registerClient,
  registerDelivery,
  registerCommerce,
} = require('../services/registrationService');

const {
  login: loginService,
  activateAccount: activateAccountService,
  forgotPassword: forgotPasswordService,
  resetPassword: resetPasswordService,
} = require('../services/authService');

const {
    createUserSession,
    destroyUserSession,
} = require('../services/sessionService');

const { CommerceType } = require('../models');

const showLogin = (req, res) => {
  if (req.session.user) {
    return res.redirect('/');
  }

  return res.render('auth/login', {
    title: 'Iniciar sesión',
  });
};

const activateAccount = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).render('auth/login', {
        title: 'Iniciar sesión',
        error: 'El enlace de activación no contiene un token.',
      });
    }

    const result = await activateAccountService(token);

    return res.render('auth/login', {
      title: 'Iniciar sesión',
      success: result.message || 'Tu cuenta ha sido activada. Ya puedes iniciar sesión.',
    });

  } catch (error) {
    console.error('Error al activar la cuenta:', error);

    return res.status(error.status || 500).render('auth/login', {
      title: 'Iniciar sesión',
      error: error.data?.message || 'No fue posible activar la cuenta. Verifica el enlace.',
    });
  }
};

const login = async (req, res) => {
    try {
        const { userNameOrEmail, password } = req.body;

        if (!userNameOrEmail?.trim() || !password) {
            return res.status(400).render('auth/login', {
                title: 'Iniciar sesión',
                userNameOrEmail,
                error: 'Introduce tu usuario o correo electrónico y contraseña.',
            });
        }

        // Autenticar al usuario mediante el backend.
        const result = await loginService(
            userNameOrEmail.trim(),
            password
        );

        // Guardar los datos del usuario y el JWT en la sesión.
        await createUserSession(
            req,
            result.user,
            result.token
        );

        // Redirigir según el rol del usuario.
        switch (result.user.role) {
            case 'Client':
                return res.redirect('/client/home');

            case 'Commerce':
                return res.redirect('/commerce/products');

            case 'Delivery':
                return res.redirect('/delivery/profile');

            case 'Admin':
                return res.redirect('/');

            default:
                await destroyUserSession(req);
                res.clearCookie('connect.sid');

                return res.status(403).render('error', {
                    title: 'Acceso denegado',
                    message: 'Tu cuenta no tiene un rol válido para acceder a la aplicación.',
                });
        }

    } catch (error) {
        console.error('Error al iniciar sesión:', error);

        return res.status(error.status || 500).render('auth/login', {
            title: 'Iniciar sesión',
            userNameOrEmail: req.body.userNameOrEmail,
            error: error.data?.message || 'No fue posible iniciar sesión. Verifica tus credenciales.',
        });
    }
};

const logout = async (req, res) => {
    try {
        await destroyUserSession(req);

        res.clearCookie('connect.sid');

        return res.redirect('/login');
    } catch (error) {
        console.error('Error al cerrar sesión:', error);

        return res.status(500).render('error', {
            title: 'Error al cerrar sesión',
            message: 'No fue posible cerrar tu sesión. Inténtalo nuevamente.',
        });
    }
};

const showRegister = async (req, res) => {
  if (req.session.user) {
    return res.redirect('/');
  }

  try {
    const commerceTypes = await CommerceType.find({
      isActive: true,
    })
      .sort({ name: 1 })
      .lean();

    return res.render('auth/register', {
      title: 'Crear cuenta',
      commerceTypes,
    });
  } catch (error) {
    console.error('Error al cargar los tipos de comercio:', error);

    return res.status(500).render('auth/register', {
      title: 'Crear cuenta',
      commerceTypes: [],
      error: 'No fue posible cargar los tipos de comercio.',
    });
  }
};

const register = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            userName,
            email,
            password,
            confirmPassword,
            phone,
            roleName,
            commerceTypeId,
            name,
            description,
            openingTime,
            closingTime,
        } = req.body;

        // Validaciones generales del formulario.
        if (!userName || !email || !password || !confirmPassword || !phone || !roleName) {
            return await renderRegistrationError(
                req,
                res,
                400,
                'Completa todos los campos obligatorios.'
            );
        }

        if (password !== confirmPassword) {
            return await renderRegistrationError(
                req,
                res,
                400,
                'Las contraseñas no coinciden.'
            );
        }

        if (password.length < 8) {
            return await renderRegistrationError(
                req,
                res,
                400,
                'La contraseña debe tener al menos 8 caracteres.'
            );
        }

        const fields = {
            userName: userName.trim().toLowerCase(),
            email: email.trim().toLowerCase(),
            password,
            confirmPassword,
            phone: phone.trim(),
        };

        let result;

        // Registro de Cliente o Delivery.
        if (roleName === 'Client' || roleName === 'Delivery') {
            if (!firstName || !lastName) {
                return await renderRegistrationError(
                    req,
                    res,
                    400,
                    'Completa tu nombre y apellido.'
                );
            }

            const profileImage = req.files?.profileImage?.[0];

            if (!profileImage) {
                return await renderRegistrationError(
                    req,
                    res,
                    400,
                    'Debes seleccionar una foto de perfil.'
                );
            }

            fields.firstName = firstName.trim();
            fields.lastName = lastName.trim();

            result = roleName === 'Client'
                ? await registerClient(fields, profileImage)
                : await registerDelivery(fields, profileImage);

        // Registro de Comercio.
        } else if (roleName === 'Commerce') {
            const logo = req.files?.logo?.[0];

            if (!name || !commerceTypeId || !openingTime || !closingTime || !logo) {
                return await renderRegistrationError(
                    req,
                    res,
                    400,
                    'Completa los datos obligatorios del comercio y selecciona su logo.'
                );
            }

            fields.name = name.trim();
            fields.description = description?.trim() || '';
            fields.commerceTypeId = commerceTypeId;
            fields.openingTime = openingTime;
            fields.closingTime = closingTime;

            result = await registerCommerce(fields, logo);

        } else {
            return await renderRegistrationError(
                req,
                res,
                400,
                'El tipo de cuenta seleccionado no es válido.'
            );
        }

        return res.status(201).render('auth/login', {
            title: 'Iniciar sesión',
            success: result.message || 'Registro completado. Revisa tu correo para activar tu cuenta.',
        });

    } catch (error) {
        console.error('Error al registrar usuario:', error);

        const validationErrors = Array.isArray(error.data?.errors)
            ? error.data.errors
            : [];

        // Si la API devolvió errores de validación, se muestran individualmente.
        if (validationErrors.length > 0) {
            return await renderRegistrationError(
                req,
                res,
                error.status || 400,
                'Revisa los siguientes campos:',
                validationErrors
            );
        }

        // No mostrar al usuario detalles internos de conexión o del servidor.
        const status = error.status && error.status >= 400 && error.status < 600
            ? error.status
            : 500;

        let message = error.data?.message || error.message;

        if (status >= 500) {
            message = 'Ocurrió un problema en el servidor al procesar tu registro. Inténtalo nuevamente.';
        } else {
            message = translateRegistrationError(message)
                || 'No se pudo completar el registro. Revisa los datos e inténtalo nuevamente.';
        }

        return await renderRegistrationError(
            req,
            res,
            status,
            message
        );
    }
};

const showForgotPassword = (req, res) => {
    if (req.session.user) {
        return res.redirect('/');
    }

    return res.render('auth/forgotPassword', {
        title: 'Recuperar contraseña',
    });
};

const forgotPassword = async (req, res) => {
    try {
        const { userNameOrEmail } = req.body;

        if (!userNameOrEmail || !userNameOrEmail.trim()) {
            return res.status(400).render('auth/forgotPassword', {
                title: 'Recuperar contraseña',
                error: 'Introduce tu correo electrónico o nombre de usuario.',
            });
        }

        await forgotPasswordService(userNameOrEmail.trim());

        return res.render('auth/forgotPassword', {
            title: 'Recuperar contraseña',
            success: 'Si la cuenta existe, recibirás instrucciones para recuperar tu cuenta.',
        });

    } catch (error) {
        console.error('Error al solicitar recuperación:', error);

        return res.status(error.status || 500).render('auth/forgotPassword', {
            title: 'Recuperar contraseña',
            error: error.data?.message || 'No fue posible procesar la solicitud. Inténtalo nuevamente.',
        });
    }
};

const showResetPassword = (req, res) => {
    if (req.session.user) {
        return res.redirect('/');
    }

    const { token } = req.query;

    if (!token) {
        return res.status(400).render('auth/login', {
            title: 'Iniciar sesión',
            error: 'El enlace de recuperación no contiene un token válido.',
        });
    }

    return res.render('auth/resetPassword', {
        title: 'Restablecer contraseña',
        token,
    });
};

const resetPassword = async (req, res) => {
    try {
        const { token, password, confirmPassword } = req.body;

        if (!token) {
            return res.status(400).render('auth/login', {
                title: 'Iniciar sesión',
                error: 'El enlace de recuperación no contiene un token válido.',
            });
        }

        if (!password || !confirmPassword) {
            return res.status(400).render('auth/resetPassword', {
                title: 'Restablecer contraseña',
                token,
                error: 'Completa ambos campos de contraseña.',
            });
        }

        if (password.length < 8) {
            return res.status(400).render('auth/resetPassword', {
                title: 'Restablecer contraseña',
                token,
                error: 'La contraseña debe tener al menos 8 caracteres.',
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).render('auth/resetPassword', {
                title: 'Restablecer contraseña',
                token,
                error: 'Las contraseñas no coinciden.',
            });
        }

        const result = await resetPasswordService(
            token,
            password,
            confirmPassword
        );

        return res.render('auth/login', {
            title: 'Iniciar sesión',
            success: result.message || 'Tu contraseña ha sido restablecida correctamente.',
        });

    } catch (error) {
        console.error('Error al restablecer la contraseña:', error);

        return res.status(error.status || 500).render('auth/resetPassword', {
            title: 'Restablecer contraseña',
            token: req.body.token,
            error: error.data?.message || 'No fue posible restablecer la contraseña.',
        });
    }
};

// Recuperar los tipos de comercio activos para volver a mostrar el formulario.
const getActiveCommerceTypes = async () => {
    return CommerceType.find({ isActive: true })
        .sort({ name: 1 })
        .lean();
};

// Convertir mensajes conocidos de la API a mensajes comprensibles en español.
const translateRegistrationError = (message = '') => {
    const translations = {
        'The submitted data is invalid.':
            'Los datos enviados no son válidos. Revisa los campos indicados.',
        'Email is already registered.':
            'Este correo electrónico ya está registrado.',
        'User name is already in use.':
            'Este nombre de usuario ya está en uso.',
        'Passwords do not match.':
            'Las contraseñas no coinciden.',
        'Password is required.':
            'Debes introducir una contraseña.',
        'Password confirmation is required.':
            'Debes confirmar tu contraseña.',
        'Password must contain at least 8 characters, including uppercase, lowercase, number, and symbol.':
            'La contraseña debe tener al menos 8 caracteres e incluir mayúsculas, minúsculas, números y símbolos.',
        'Email is invalid.':
            'El correo electrónico no tiene un formato válido.',
        'Phone contains invalid characters.':
            'El teléfono contiene caracteres no permitidos.',
        'Phone is required.':
            'Debes introducir un número de teléfono.',
        'Profile image is required.':
            'Debes seleccionar una foto de perfil.',
        'Logo is required.':
            'Debes seleccionar el logo del comercio.',
        'Commerce type is invalid.':
            'El tipo de comercio seleccionado no es válido.',
        'Commerce type is required.':
            'Debes seleccionar un tipo de comercio.',
        'Name is required.':
            'Debes introducir el nombre.',
        'First name is required.':
            'Debes introducir tu nombre.',
        'Last name is required.':
            'Debes introducir tu apellido.',
        'Opening time is required.':
            'Debes indicar la hora de apertura.',
        'Closing time is required.':
            'Debes indicar la hora de cierre.',
    };

    if (!message) {
        return 'No se pudo completar el registro. Revisa los datos e inténtalo nuevamente.';
    }

    return translations[message] || message;
};

// Conservar los datos no sensibles que el usuario ya había escrito.
// Las contraseñas y los archivos nunca se vuelven a cargar en el formulario.
const getRegistrationFormData = (body = {}) => ({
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

// Volver a mostrar el formulario con sus tipos de comercio y los errores.
const renderRegistrationError = async (
    req,
    res,
    status,
    message,
    validationErrors = []
) => {
    let commerceTypes = [];

    try {
        commerceTypes = await getActiveCommerceTypes();
    } catch (error) {
        console.error('Error al recuperar tipos de comercio:', error);
    }

    const safeValidationErrors = Array.isArray(validationErrors)
        ? validationErrors
        : [];

    const errors = safeValidationErrors.map((item) => ({
        field: item.field || item.path || '',
        message: translateRegistrationError(item.message || item.msg || ''),
    }));

    const formData = getRegistrationFormData(req.body);

    return res.status(status).render('auth/register', {
        title: 'Crear cuenta',
        error: translateRegistrationError(message),
        errors,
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

module.exports = {
    showLogin,
    login,
    logout,
    showRegister,
    register,
    activateAccount,
    showForgotPassword,
    forgotPassword,
    showResetPassword,
    resetPassword,
};