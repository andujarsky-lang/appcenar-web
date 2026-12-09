const { toCommerceView } = require('../presenters/catalogPresenter');
const favoriteService = require('../services/clientFavoriteService');
const { paginationView } = require('../utils/adminPagination');
const { flashError, renderError } = require('../utils/errorView');
const {
    favoritesApiParams,
    favoritesQuery,
} = require('../utils/favoritesQuery');

// Solo se permite volver a páginas internas del cliente.
const safeReturnPath = (req, fallback) => {
    const { returnTo } = req.body;

    return typeof returnTo === 'string' &&
        returnTo.startsWith('/client/') &&
        !returnTo.startsWith('//')
        ? returnTo
        : fallback;
};

const addFavorite = async (req, res) => {
    try {
        await favoriteService.addFavorite(req.params.commerceId);
        req.session.flashSuccess = 'El comercio se agregó a tus favoritos.';
    } catch (error) {
        flashError(req, error, 'No fue posible agregar el comercio a favoritos.');
    }

    return res.redirect(safeReturnPath(req, '/client/home'));
};

const removeFavorite = async (req, res) => {
    try {
        await favoriteService.removeFavorite(req.params.commerceId);
        req.session.flashSuccess = 'El comercio se eliminó de tus favoritos.';
    } catch (error) {
        flashError(req, error, 'No fue posible eliminar el favorito.');
    }

    return res.redirect(safeReturnPath(req, '/client/favorites'));
};

const showFavorites = async (req, res) => {
    try {
        const query = favoritesQuery(req.query);
        const response = await favoriteService.getFavorites(
            favoritesApiParams(query),
        );
        const commerces = (response.data || [])
            .filter((favorite) => favorite.commerce)
            .map((favorite) => ({
                ...toCommerceView(favorite.commerce),
                _id: favorite.commerce.id,
                logo: toCommerceView(favorite.commerce).logoUrl,
                isFavorite: true,
            }));

        return res.render('client/favorites', {
            title: 'Mis favoritos',
            user: req.session.user,
            commerces,
            hasFavorites: commerces.length > 0,
            filters: {
                ...query,
                directionAsc: query.sortDirection === 'asc',
                directionDesc: query.sortDirection === 'desc',
            },
            pagination: paginationView({
                baseUrl: '/client/favorites',
                page: response.pagination.page,
                pageSize: response.pagination.pageSize,
                totalItems: response.pagination.totalItems,
                query: { search: query.search, sortDirection: query.sortDirection },
            }),
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar tus favoritos.');
    }
};

module.exports = {
    addFavorite,
    removeFavorite,
    showFavorites,
};
