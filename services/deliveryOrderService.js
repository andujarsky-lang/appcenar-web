const { get, patch } = require('./apiService');

// Obtener las entregas asignadas al repartidor autenticado.
const getDeliveryOrders = (params = {}) => {
    const query = new URLSearchParams(params).toString();

    return get(`/orders/delivery${query ? `?${query}` : ''}`);
};

// Obtener el detalle de una entrega.
const getDeliveryOrderById = (orderId) => {
    return get(`/orders/delivery/${encodeURIComponent(orderId)}`);
};

// Marcar una entrega como completada.
const completeDeliveryOrder = (orderId) => {
    return patch(
        `/orders/${encodeURIComponent(orderId)}/complete`,
        {}
    );
};

module.exports = {
    getDeliveryOrders,
    getDeliveryOrderById,
    completeDeliveryOrder,
};