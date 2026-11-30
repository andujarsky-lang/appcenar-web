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

        // Redirigir según el rol.
        if (result.user.role === 'Client') {
            return res.redirect('/client/home');
        }

        return res.redirect('/');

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

    if (!userName || !email || !password || !confirmPassword || !phone || !roleName) {
      return res.status(400).render('auth/register', {
        title: 'Crear cuenta',
        error: 'Completa todos los campos obligatorios.',
        commerceTypes: [],
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).render('auth/register', {
        title: 'Crear cuenta',
        error: 'Las contraseñas no coinciden.',
        commerceTypes: [],
      });
    }

    if (password.length < 8) {
      return res.status(400).render('auth/register', {
        title: 'Crear cuenta',
        error: 'La contraseña debe tener al menos 8 caracteres.',
        commerceTypes: [],
      });
    }

    const fields = {
      userName: userName.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      password,
      confirmPassword,
      phone: phone.trim(),
    };

    let result;

    if (roleName === 'Client' || roleName === 'Delivery') {
      if (!firstName || !lastName) {
        return res.status(400).render('auth/register', {
          title: 'Crear cuenta',
          error: 'Completa tu nombre y apellido.',
          commerceTypes: [],
        });
      }

      const profileImage = req.files?.profileImage?.[0];

      if (!profileImage) {
        return res.status(400).render('auth/register', {
          title: 'Crear cuenta',
          error: 'Debes seleccionar una foto de perfil.',
          commerceTypes: [],
        });
      }

      fields.firstName = firstName.trim();
      fields.lastName = lastName.trim();

      result = roleName === 'Client'
        ? await registerClient(fields, profileImage)
        : await registerDelivery(fields, profileImage);

    } else if (roleName === 'Commerce') {
      const logo = req.files?.logo?.[0];

      if (!name || !commerceTypeId || !openingTime || !closingTime || !logo) {
        return res.status(400).render('auth/register', {
          title: 'Crear cuenta',
          error: 'Completa los datos obligatorios del comercio y selecciona su logo.',
          commerceTypes: [],
        });
      }

      fields.name = name.trim();
      fields.description = description?.trim() || '';
      fields.commerceTypeId = commerceTypeId;
      fields.openingTime = openingTime;
      fields.closingTime = closingTime;

      result = await registerCommerce(fields, logo);

    } else {
      return res.status(400).render('auth/register', {
        title: 'Crear cuenta',
        error: 'El tipo de cuenta seleccionado no es válido.',
        commerceTypes: [],
      });
    }

    return res.status(201).render('auth/login', {
      title: 'Iniciar sesión',
      success: result.message || 'Registro completado. Revisa tu correo para activar tu cuenta.',
    });

  } catch (error) {
    console.error('Error al registrar usuario:', error);

    const status = error.status || 500;
    const message = error.data?.message || error.message || 'No se pudo completar el registro.';

    return res.status(status).render('auth/register', {
      title: 'Crear cuenta',
      error: message,
      commerceTypes: [],
    });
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
            success: 'Si la cuenta existe, recibirás instrucciones para recuperar tu contraseña.',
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