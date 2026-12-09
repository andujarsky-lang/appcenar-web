const { get, post, del } = require('./apiService');

// Comercios favoritos del cliente (se omiten los parámetros vacíos).
const getFavorites = (params = {}) => {
    const query = new URLSearchParams(
        Object.entries(params).filter(
            ([, value]) =>
                value !== undefined &&
                value !== null &&
                String(value).trim() !== '',
        ),
    ).toString();

    return get(`/favorites${query ? `?${query}` : ''}`);
};

const addFavorite = (commerceId) => post('/favorites', { commerceId });

const removeFavorite = (commerceId) =>
    del(`/favorites/${encodeURIComponent(commerceId)}`);

module.exports = {
    addFavorite,
    getFavorites,
    removeFavorite,
};
