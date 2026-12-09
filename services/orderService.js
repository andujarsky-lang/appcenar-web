const { get, patch } = require('./apiService');

const withQuery = (path, params = {}) => {
    const query = new URLSearchParams(params).toString();

    return `${path}${query ? `?${query}` : ''}`;
};

// Pedidos del comercio autenticado, del más reciente al más antiguo.
const getCommerceOrders = (params = {}) =>
    get(
        withQuery('/orders/commerce', {
            page: 1,
            pageSize: 100,
            sortBy: 'createdAt',
            sortDirection: 'desc',
            ...params,
        }),
    );

const getCommerceOrderById = (orderId) =>
    get(`/orders/commerce/${encodeURIComponent(orderId)}`);

// Asignación automática del primer delivery disponible.
const assignDelivery = (orderId) =>
    patch(`/orders/${encodeURIComponent(orderId)}/assign-delivery`, {});

module.exports = {
    assignDelivery,
    getCommerceOrderById,
    getCommerceOrders,
    withQuery,
};
