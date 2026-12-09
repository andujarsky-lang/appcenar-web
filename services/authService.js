const { post } = require('./apiService');

const activateAccount = (token) => post('/auth/confirm-email', { token });

const login = (userNameOrEmail, password) =>
    post('/auth/login', { userNameOrEmail: userNameOrEmail.trim(), password });

const forgotPassword = (userNameOrEmail) =>
    post('/auth/forgot-password', { userNameOrEmail: userNameOrEmail.trim() });

const resetPassword = (token, password, confirmPassword) =>
    post('/auth/reset-password', { token, password, confirmPassword });

module.exports = {
    activateAccount,
    forgotPassword,
    login,
    resetPassword,
};
