const { paginationView } = require('../utils/adminPagination');
const { buildImageUrl } = require('../utils/imageUrl');
const { activeStatus, formatDate } = require('./formatters');

const toCommerceTypeRow = (type, commerceCount) => ({
    ...type,
    iconUrl: buildImageUrl(type.icon),
    createdAtLabel: formatDate(type.createdAt),
    commerceCount,
    ...activeStatus(type.isActive),
});

const toCommerceTypeListView = ({ result, counts, query, flash }) => {
    const commerceTypes = result.data.map((type) =>
        toCommerceTypeRow(type, counts.get(type.id) || 0),
    );

    return {
        title: 'Tipos de comercio',
        pageTitle: 'Tipos de comercio',
        commerceTypes,
        hasCommerceTypes: commerceTypes.length > 0,
        filters: {
            ...query,
            statusAll: query.status === 'all',
            statusActive: query.status === 'active',
            statusInactive: query.status === 'inactive',
            sortName: query.sortBy === 'name',
            sortCreatedAt: query.sortBy === 'createdAt',
            directionAsc: query.sortDirection === 'asc',
            directionDesc: query.sortDirection === 'desc',
        },
        pagination: paginationView({
            baseUrl: '/admin/commerce-types',
            page: result.pagination.page,
            pageSize: result.pagination.pageSize,
            totalItems: result.pagination.totalItems,
            query: {
                search: query.search,
                status: query.status,
                sortBy: query.sortBy,
                sortDirection: query.sortDirection,
            },
        }),
        ...flash,
    };
};

const toCommerceTypeFormView = ({ type, error }) => {
    const isCreate = !type.id;
    const title = isCreate ? 'Crear tipo de comercio' : 'Editar tipo de comercio';

    return {
        title,
        pageTitle: title,
        formAction: isCreate
            ? '/admin/commerce-types'
            : `/admin/commerce-types/${type.id}`,
        submitLabel: isCreate ? 'Crear tipo de comercio' : 'Guardar cambios',
        isCreate,
        type: { ...type, iconUrl: buildImageUrl(type.icon) },
        error,
    };
};

module.exports = {
    toCommerceTypeFormView,
    toCommerceTypeListView,
};
