const { get, post, del } = require('./apiService');

// Obtener los comercios favoritos del cliente.
const getFavorites = (params = {}) => {
    const query = new URLSearchParams(params).toString();

    return get(`/favorites${query ? `?${query}` : ''}`);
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