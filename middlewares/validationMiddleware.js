const { validationResult } = require('express-validator');

const validateLogin = (req, res, next) => {
    const result = validationResult(req);

    if (result.isEmpty()) {
        return next();
    }

    return res.status(400).render('auth/login', {
        title: 'Iniciar sesión',
        error: result.array()[0].msg,
        userNameOrEmail: req.body.userNameOrEmail,
    });
};

module.exports = {
    validateLogin,
};
