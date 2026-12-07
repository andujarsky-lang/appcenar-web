const { get, patch } = require('./apiService');
const { withQuery } = require('./orderService');

// Pedidos asignados al delivery autenticado.
const getDeliveryOrders = () =>
    get(withQuery('/orders/delivery', { page: 1, pageSize: 100 }));

const getDeliveryOrderById = (orderId) =>
    get(`/orders/delivery/${encodeURIComponent(orderId)}`);

// Solo el delivery asignado puede completar un pedido en proceso.
const completeDeliveryOrder = (orderId) =>
    patch(`/orders/${encodeURIComponent(orderId)}/complete`, {});

module.exports = {
    completeDeliveryOrder,
    getDeliveryOrderById,
    getDeliveryOrders,
};
