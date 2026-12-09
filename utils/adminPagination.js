const escapeRegex = (value) =>
    String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Búsqueda "contiene", sin distinguir mayúsculas; null si está vacía.
const searchRegex = (search) => {
    const value = String(search || '').trim();

    return value ? new RegExp(escapeRegex(value), 'i') : null;
};

const adminListQuery = (query = {}) => {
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
        sortBy: ['userName', 'email', 'createdAt'].includes(query.sortBy)
            ? query.sortBy
            : 'createdAt',
        sortDirection: query.sortDirection === 'asc' ? 'asc' : 'desc',
    };
};

const paginationView = ({
    baseUrl,
    page,
    pageSize,
    totalItems,
    query,
}) => {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(page, totalPages);
    const link = (targetPage) => {
        const parameters = new URLSearchParams({
            ...query,
            page: String(targetPage),
            pageSize: String(pageSize),
        });

        return `${baseUrl}?${parameters.toString()}`;
    };

    return {
        baseUrl,
        page: safePage,
        pageSize,
        totalItems,
        totalPages,
        hasPrevious: safePage > 1,
        hasNext: safePage < totalPages,
        previousUrl: safePage > 1 ? link(safePage - 1) : null,
        nextUrl: safePage < totalPages ? link(safePage + 1) : null,
    };
};

module.exports = {
    adminListQuery,
    escapeRegex,
    paginationView,
    searchRegex,
};
