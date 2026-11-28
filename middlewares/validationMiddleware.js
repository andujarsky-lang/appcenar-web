const { validationResult } = require('express-validator');

const validateRequest = (req, res, next) => {
    const result = validationResult(req);

    if (result.isEmpty()) {
        return next();
    }

    return res.status(400).render('error', {
        title: 'Solicitud inválida',
        message: result.array()[0].msg,
    });
};

module.exports = {
    validateRequest,
};
