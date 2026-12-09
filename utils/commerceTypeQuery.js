const commerceTypeQuery = (query = {}) => {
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
                : 10,
        search: String(query.search || '').trim().slice(0, 100),
        status: ['active', 'inactive'].includes(query.status)
            ? query.status
            : 'all',
        sortBy: ['name', 'createdAt'].includes(query.sortBy)
            ? query.sortBy
            : 'name',
        sortDirection: query.sortDirection === 'desc' ? 'desc' : 'asc',
    };
};

const commerceTypeApiParams = (query) => {
    const parameters = {
        page: query.page,
        pageSize: query.pageSize,
        sortBy: query.sortBy,
        sortDirection: query.sortDirection,
    };

    if (query.search) {
        parameters.search = query.search;
    }

    if (query.status !== 'all') {
        parameters.isActive = query.status === 'active' ? 'true' : 'false';
    }

    return parameters;
};

module.exports = {
    commerceTypeApiParams,
    commerceTypeQuery,
};
