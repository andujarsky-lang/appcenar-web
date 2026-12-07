const bcrypt = require('bcryptjs');

const BCRYPT_ROUNDS = 12;

// Las contraseñas se guardan siempre como hash bcrypt.
const hashPassword = (password) => bcrypt.hash(password, BCRYPT_ROUNDS);

module.exports = {
    hashPassword,
};
