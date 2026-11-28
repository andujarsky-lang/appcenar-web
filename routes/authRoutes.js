const express = require('express');
const router = express.Router();

const { uploadRegistrationImage } = require('../middlewares/uploadMiddleware');
const { requireGuest } = require('../middlewares/authMiddleware');

const {
    showLogin,
    login,
    logout,
    showRegister,
    register,
    activateAccount,
    showForgotPassword,
    showResetPassword,
} = require('../controllers/authController');

router.get('/login', requireGuest, showLogin);
router.post('/login', requireGuest, login);

router.post('/logout', logout);

router.get('/register', requireGuest, showRegister);
router.post('/register', requireGuest, uploadRegistrationImage, register);

router.get('/activate', activateAccount);

router.get('/forgot-password', requireGuest, showForgotPassword);
router.get('/reset-password', requireGuest, showResetPassword);

module.exports = router;