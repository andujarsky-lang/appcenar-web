const { ORDER_STATUSES } = require('../constants/domain');
const { buildImageUrl } = require('../utils/imageUrl');
const { formatCurrency, formatDateTime } = require('./formatters');

const STATUS_LABELS = {
    [ORDER_STATUSES.PENDING]: 'Pendiente',
    [ORDER_STATUSES.IN_PROGRESS]: 'En proceso',
    [ORDER_STATUSES.COMPLETED]: 'Completado',
};

// Clases completas para badges (cliente y comercio).
const STATUS_BADGES = {
    [ORDER_STATUSES.PENDING]: 'bg-warning text-dark',
    [ORDER_STATUSES.IN_PROGRESS]: 'bg-primary',
    [ORDER_STATUSES.COMPLETED]: 'bg-success',
};

// Vistas del delivery: usan "bg-{{statusClass}}".
const DELIVERY_STATUS = {
    [ORDER_STATUSES.IN_PROGRESS]: { label: 'En camino', color: 'warning' },
    [ORDER_STATUSES.COMPLETED]: { label: 'Completada', color: 'success' },
};

const productCountOf = (order) =>
    order.productCount ??
    (order.items || []).reduce((total, item) => total + item.quantity, 0);

const toItemView = (item) => ({
    ...item,
    imageUrl: buildImageUrl(item.image),
    formattedPrice: formatCurrency(item.unitPrice),
    formattedTotal: formatCurrency(item.lineTotal),
    formattedLineTotal: formatCurrency(item.lineTotal),
});

/** Pedido listo para las vistas del cliente y del comercio. */
const toOrderView = (order) => ({
    ...order,
    id: String(order.id || order._id),
    commerce: order.commerce
        ? { ...order.commerce, logoUrl: buildImageUrl(order.commerce.logo) }
        : order.commerce,
    items: (order.items || []).map(toItemView),
    productCount: productCountOf(order),
    formattedDate: formatDateTime(order.createdAt),
    formattedSubtotal: formatCurrency(order.subtotal),
    formattedItbis: formatCurrency(order.itbisAmount),
    formattedTotal: formatCurrency(order.total),
    statusLabel: STATUS_LABELS[order.status] || order.status,
    statusClass: STATUS_BADGES[order.status] || 'bg-secondary',
    isCompleted: order.status === ORDER_STATUSES.COMPLETED,
});

/** Pedido listo para las vistas del delivery. */
const toDeliveryOrderView = (order) => {
    const status = DELIVERY_STATUS[order.status];

    return {
        ...toOrderView(order),
        statusLabel: status?.label || order.status,
        statusClass: status?.color || 'secondary',
        canComplete: order.status === ORDER_STATUSES.IN_PROGRESS,
    };
};

module.exports = {
    toDeliveryOrderView,
    toOrderView,
};
