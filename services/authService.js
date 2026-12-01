const { post } = require('./apiService');

const activateAccount = (token) => {
    return post('/auth/confirm-email', { token });
};

const login = (userNameOrEmail, password) => {
    return post('/auth/login', {
        userNameOrEmail,
        password,
    });
};

const forgotPassword = (userNameOrEmail) => {
    return post('/auth/forgot-password', {
        userNameOrEmail,
    });
};

const resetPassword = (token, password, confirmPassword) => {
    return post('/auth/reset-password', {
        token,
        password,
        confirmPassword,
    });
};

module.exports = {
    activateAccount,
    forgotPassword,
    login,
    resetPassword,
};
