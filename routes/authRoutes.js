const express = require('express');
const {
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
} = require('../controllers/authController');
const { requireGuest } = require('../middlewares/authMiddleware');
const { uploadRegistrationImage } = require('../middlewares/uploadMiddleware');
const {
    validateForm,
    validateLogin,
} = require('../middlewares/validationMiddleware');
const validators = require('../validators/authValidators');

const router = express.Router();

// Pantalla inicial: si ya hay sesión, se redirige al home del rol.
router.get('/login', requireGuest, showLogin);
router.post('/login', requireGuest, validators.login, validateLogin, login);
router.post('/logout', logout);

// Registro de cliente, delivery o comercio.
router.get('/register', requireGuest, showRegister);
router.post(
    '/register',
    requireGuest,
    uploadRegistrationImage,
    validators.register,
    validateForm(renderRegisterError),
    register,
);

// Enlace de activación recibido por correo.
router.get(
    '/confirm-email',
    validators.tokenQuery,
    validateForm((req, res, message) =>
        res.status(400).render('auth/login', {
            title: 'Iniciar sesión',
            error: message,
        }),
    ),
    activateAccount,
);

// Recuperación de contraseña.
router.get('/forgot-password', requireGuest, showForgotPassword);
router.post(
    '/forgot-password',
    requireGuest,
    validators.forgotPassword,
    validateForm(renderForgotPasswordError),
    forgotPassword,
);
router.get(
    '/reset-password',
    requireGuest,
    validators.tokenQuery,
    validateForm((req, res, message) =>
        res.status(400).render('auth/login', {
            title: 'Iniciar sesión',
            error: message,
        }),
    ),
    showResetPassword,
);
router.post(
    '/reset-password',
    requireGuest,
    validators.resetPassword,
    validateForm(renderResetPasswordError),
    resetPassword,
);

module.exports = router;
