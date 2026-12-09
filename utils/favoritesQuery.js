// Parámetros seguros del listado de favoritos del cliente.
const favoritesQuery = (query = {}) => {
    const requestedPage = Number(query.page);
    const requestedPageSize = Number(query.pageSize);

    return {
        page:
            Number.isInteger(requestedPage) && requestedPage > 0
                ? requestedPage
                : 1,
        pageSize:
            Number.isInteger(requestedPageSize) &&
            requestedPageSize >= 1 &&
            requestedPageSize <= 50
                ? requestedPageSize
                : 12,
        search: String(query.search || '').trim().slice(0, 100),
        sortDirection: query.sortDirection === 'asc' ? 'asc' : 'desc',
    };
};

// Parámetros enviados al API. La búsqueda vacía no se envía.
const favoritesApiParams = (query) => {
    const parameters = {
        page: query.page,
        pageSize: query.pageSize,
        sortDirection: query.sortDirection,
    };

    if (query.search) {
        parameters.search = query.search;
    }

    return parameters;
};

module.exports = {
    favoritesApiParams,
    favoritesQuery,
};
