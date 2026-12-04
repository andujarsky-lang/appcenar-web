const {
    getDeliveryOrders,
    getDeliveryOrderById,
    completeDeliveryOrder,
} = require('../services/deliveryOrderService');

const config = require('../config/environment');

const apiOrigin = new URL(config.apiBaseUrl).origin;

// Formatear cantidades monetarias.
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-DO', {
        style: 'currency',
        currency: 'DOP',
    }).format(amount || 0);
};

// Formatear fechas.
const formatDate = (date) => {
    if (!date) return 'Fecha no disponible';

    return new Date(date).toLocaleString('es-DO', {
        dateStyle: 'short',
        timeStyle: 'short',
    });
};

// Preparar la información de cada pedido.
const formatOrder = (order) => ({
    ...order,

    formattedTotal: formatCurrency(order.total),
    formattedSubtotal: formatCurrency(order.subtotal),
    formattedItbis: formatCurrency(order.itbisAmount),
    formattedDate: formatDate(order.createdAt),

    statusLabel: order.status === 'InProgress'
        ? 'En camino'
        : order.status === 'Completed'
            ? 'Completada'
            : order.status,

    statusClass: order.status === 'InProgress'
        ? 'warning'
        : order.status === 'Completed'
            ? 'success'
            : 'secondary',

    // Preparar los productos y sus imágenes.
    items: (order.items || []).map((item) => ({
        ...item,

        imageUrl: item.image
            ? `${apiOrigin}${item.image.startsWith('/') ? '' : '/'}${item.image}`
            : null,

        formattedPrice: formatCurrency(item.unitPrice),
        formattedLineTotal: formatCurrency(item.lineTotal),
    })),
});

// Mostrar las entregas asignadas al repartidor.
const showDeliveryOrders = async (req, res) => {
    try {
        const response = await getDeliveryOrders({
            page: 1,
            pageSize: 100,
        });

        const orders = (response.data || []).map(formatOrder);

        return res.render('delivery/orders', {
            title: 'Mis entregas',
            orders,
        });

    } catch (error) {
        console.error('Error al cargar las entregas:', error);

        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar tus entregas.',
        });
    }
};

// Mostrar el detalle de una entrega.
const showDeliveryOrderDetail = async (req, res) => {
    try {
        const response = await getDeliveryOrderById(req.params.id);
        const order = response.data;

        return res.render('delivery/order-detail', {
            title: 'Detalle de entrega',

            order: {
                ...formatOrder(order),
                address: order.address,
                canComplete: order.status === 'InProgress',
            },
        });

    } catch (error) {
        console.error('Error al cargar el detalle de entrega:', error);

        if (error.status === 404) {
            return res.status(404).render('error', {
                title: 'Entrega no encontrada',
                message: 'No se encontró esta entrega o no tienes acceso a ella.',
            });
        }

        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar el detalle de la entrega.',
        });
    }
};

// Completar una entrega.
const completeDelivery = async (req, res) => {
    try {
        await completeDeliveryOrder(req.params.id);

        req.session.flashSuccess = 'Entrega completada correctamente.';

        return res.redirect(`/delivery/orders/${req.params.id}`);

    } catch (error) {
        console.error('Error al completar la entrega:', error);

        req.session.flashError =
            error.data?.message || 'No fue posible completar la entrega.';

        return res.redirect(`/delivery/orders/${req.params.id}`);
    }
};

module.exports = {
    showDeliveryOrders,
    showDeliveryOrderDetail,
    completeDelivery,
};
