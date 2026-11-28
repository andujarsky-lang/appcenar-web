const {
  registerClient,
  registerDelivery,
  registerCommerce,
} = require('../services/registrationService');

const {
  activateAccount: activateAccountService,
} = require('../services/authService');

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
  return res.status(501).render('auth/login', {
    title: 'Iniciar sesión',
    error: 'El inicio de sesión está pendiente de integración con el API.',
  });
};

const logout = (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      console.error('Error al cerrar sesión:', error);
      return res.redirect('/');
    }

    res.clearCookie('connect.sid');
    return res.redirect('/login');
  });
};

const showRegister = (req, res) => {
  if (req.session.user) {
    return res.redirect('/');
  }

  return res.render('auth/register', {
    title: 'Crear cuenta',
    commerceTypes: [],
  });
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

module.exports = {
    showLogin,
    login,
    logout,
    showRegister,
    register,
    activateAccount,
    showForgotPassword,
    showResetPassword,
};