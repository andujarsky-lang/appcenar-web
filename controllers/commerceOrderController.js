const {
    getCommerceOrders,
    getCommerceOrderById,
    assignDelivery,
} = require('../services/orderService');

const { getAccountProfile } = require('../services/accountProfileService');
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

    return new Intl.DateTimeFormat('es-DO', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(date));
};

// Traducir los estados de los pedidos.
const getStatusLabel = (status) => {
    const statuses = {
        Pending: 'Pendiente',
        InProgress: 'En proceso',
        Completed: 'Completado',
        Cancelled: 'Cancelado',
    };

    return statuses[status] || status;
};

// Obtener la clase Bootstrap correspondiente al estado.
const getStatusClass = (status) => {
    const classes = {
        Pending: 'bg-warning text-dark',
        InProgress: 'bg-primary',
        Completed: 'bg-success',
        Cancelled: 'bg-danger',
    };

    return classes[status] || 'bg-secondary';
};

// Mostrar los pedidos en el inicio del comercio.
const showCommerceDashboard = async (req, res) => {
    try {
        const [ordersResponse, profile] = await Promise.all([
            getCommerceOrders({
                page: 1,
                pageSize: 100,
                sortBy: 'createdAt',
                sortDirection: 'desc',
            }),
            getAccountProfile(),
        ]);

        const orders = (ordersResponse.data || []).map(order => ({
            ...order,
            formattedDate: formatDate(order.createdAt),
            formattedTotal: formatCurrency(order.total),
            statusLabel: getStatusLabel(order.status),
            statusClass: getStatusClass(order.status),
        }));

        return res.render('commerce/dashboard', {
            title: 'Pedidos del comercio',
            commerceName: profile.commerce.name,
            orders,
            totalOrders: orders.length,
        });
    } catch (error) {
        console.error('Error al cargar los pedidos:', error);

        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message:
                error.data?.message ||
                'No fue posible cargar los pedidos del comercio.',
        });
    }
};

// Mostrar los detalles de un pedido.
const showCommerceOrderDetail = async (req, res) => {
    try {
        const response = await getCommerceOrderById(req.params.id);
        const order = response.data;

        const items = (order.items || []).map(item => ({
            ...item,
            imageUrl: item.image
                ? `${apiOrigin}${item.image.startsWith('/') ? '' : '/'}${item.image}`
                : null,
            formattedPrice: formatCurrency(item.unitPrice),
            formattedTotal: formatCurrency(item.lineTotal),
        }));

        return res.render('commerce/order-detail', {
            title: 'Detalle del pedido',
            order: {
                ...order,
                items,
                formattedDate: formatDate(order.createdAt),
                formattedTotal: formatCurrency(order.total),
                formattedSubtotal: formatCurrency(order.subtotal),
                formattedItbis: formatCurrency(order.itbisAmount),
                statusLabel: getStatusLabel(order.status),
                statusClass: getStatusClass(order.status),
                canAssignDelivery: order.canAssignDelivery,
                isCompleted: order.status === 'Completed',
            },
        });
    } catch (error) {
        console.error('Error al consultar el pedido:', error);

        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message:
                error.data?.message ||
                'No fue posible cargar los detalles del pedido.',
        });
    }
};

// Solicitar la asignación automática de un repartidor.
const assignCommerceDelivery = async (req, res) => {
    try {
        await assignDelivery(req.params.id);

        req.session.flashSuccess =
            'Repartidor asignado correctamente. El pedido está en proceso.';
    } catch (error) {
        console.error('Error al asignar repartidor:', error);

        req.session.flashError =
            error.data?.message ||
            'No fue posible asignar un repartidor al pedido.';
    }

    return res.redirect(`/commerce/orders/${req.params.id}`);
};

module.exports = {
    showCommerceDashboard,
    showCommerceOrderDetail,
    assignCommerceDelivery,
};
