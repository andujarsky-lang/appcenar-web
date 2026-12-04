const { buildImageUrl } = require('../utils/imageUrl');
const { paginationView } = require('../utils/adminPagination');
const {
    favoritesApiParams,
    favoritesQuery,
} = require('../utils/favoritesQuery');

const {
    getFavorites,
    addFavorite: saveFavorite,
    removeFavorite: deleteFavorite,
} = require('../services/clientFavoriteService');

const getSafeReturnPath = (req, fallback) => {
    const returnTo = req.body.returnTo;

    if (
        typeof returnTo === 'string' &&
        returnTo.startsWith('/client/') &&
        !returnTo.startsWith('//')
    ) {
        return returnTo;
    }

    return fallback;
};

// Agregar comercio a favoritos.
const addFavorite = async (req, res) => {
    try {
        await saveFavorite(req.params.commerceId);

        req.session.flashSuccess =
            'El comercio se agregó a tus favoritos.';

        return res.redirect(
            getSafeReturnPath(req, '/client/home')
        );
    } catch (error) {
        console.error('Error al agregar favorito:', error);

        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message:
                error.data?.message ||
                'No fue posible agregar el comercio a favoritos.',
        });
    }
};

// Eliminar comercio de favoritos.
const removeFavorite = async (req, res) => {
    try {
        await deleteFavorite(req.params.commerceId);

        req.session.flashSuccess =
            'El comercio se eliminó de tus favoritos.';

        return res.redirect(
            getSafeReturnPath(req, '/client/favorites')
        );
    } catch (error) {
        console.error('Error al eliminar favorito:', error);

        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message:
                error.data?.message ||
                'No fue posible eliminar el favorito.',
        });
    }
};

// Mostrar los favoritos del cliente.
const showFavorites = async (req, res) => {
    try {
        const query = favoritesQuery(req.query);
        const response = await getFavorites(favoritesApiParams(query));

        const favoriteCommerces = (response.data || [])
            .filter(favorite => favorite.commerce)
            .map(favorite => {
                const commerce = favorite.commerce;

                return {
                    ...commerce,
                    _id: commerce.id,
                    isFavorite: true,
                    logo: buildImageUrl(commerce.logo),
                };
            });

        const pagination = paginationView({
            baseUrl: '/client/favorites',
            page: response.pagination?.page ?? query.page,
            pageSize: response.pagination?.pageSize ?? query.pageSize,
            totalItems:
                response.pagination?.totalItems ??
                favoriteCommerces.length,
            query: {
                search: query.search,
                sortDirection: query.sortDirection,
            },
        });

        return res.render('client/favorites', {
            title: 'Mis favoritos | AppCenar',
            user: req.session.user,
            commerces: favoriteCommerces,
            hasFavorites: favoriteCommerces.length > 0,
            filters: {
                ...query,
                directionAsc: query.sortDirection === 'asc',
                directionDesc: query.sortDirection === 'desc',
            },
            pagination,
        });
    } catch (error) {
        console.error('Error al consultar favoritos:', error);

        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message:
                error.data?.message ||
                'No fue posible cargar tus favoritos.',
        });
    }
};

module.exports = {
    addFavorite,
    removeFavorite,
    showFavorites,
};