const { get, patch } = require('./apiService');

// Obtener los pedidos del comercio autenticado.
const getCommerceOrders = (params = {}) => {
    const query = new URLSearchParams(params).toString();

    return get(`/orders/commerce${query ? `?${query}` : ''}`);
};

// Obtener los detalles de un pedido del comercio.
const getCommerceOrderById = (orderId) => {
    return get(`/orders/commerce/${encodeURIComponent(orderId)}`);
};

// Solicitar la asignación automática de un repartidor.
const assignDelivery = (orderId) => {
    return patch(
        `/orders/${encodeURIComponent(orderId)}/assign-delivery`,
        {}
    );
};

module.exports = {
    getCommerceOrders,
    getCommerceOrderById,
    assignDelivery,
};
