const { get, patch } = require('./apiService');

/**
 * Obtiene el perfil del usuario autenticado.
 */
const getAccountProfile = async () => {
    return get('/account/me');
};

/**
 * Actualiza el perfil del usuario autenticado.
 * Utiliza FormData para permitir el envío de imágenes.
 */
const updateAccountProfile = async (formData) => {
    return patch('/account/me', formData);
};

module.exports = {
    getAccountProfile,
    updateAccountProfile,
};