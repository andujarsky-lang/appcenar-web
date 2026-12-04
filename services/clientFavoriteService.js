const { get, post, del } = require('./apiService');

// Obtener los comercios favoritos del cliente.
// Se omiten los parámetros vacíos para no enviar valores en blanco al API.
const getFavorites = (params = {}) => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === null) {
            return;
        }

        if (String(value).trim() === '') {
            return;
        }

        query.set(key, value);
    });

    const queryString = query.toString();

    return get(`/favorites${queryString ? `?${queryString}` : ''}`);
};

// Agregar un comercio a favoritos.
const addFavorite = (commerceId) => {
    return post('/favorites', { commerceId });
};

// Eliminar un comercio de favoritos.
const removeFavorite = (commerceId) => {
    return del(`/favorites/${encodeURIComponent(commerceId)}`);
};

module.exports = {
    getFavorites,
    addFavorite,
    removeFavorite,
};