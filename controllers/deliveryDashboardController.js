const {
    getDeliveryOrders,
} = require('../services/deliveryOrderService');

const showDeliveryDashboard = async (req, res) => {
    try {
        const response = await getDeliveryOrders({
            page: 1,
            pageSize: 100,
        });

        const orders = response.data || [];

        const activeOrders = orders.filter(
            order => order.status === 'InProgress'
        );

        const completedOrders = orders.filter(
            order => order.status === 'Completed'
        );

        const formattedOrders = orders.map(order => ({
            ...order,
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
            formattedTotal: new Intl.NumberFormat('es-DO', {
                style: 'currency',
                currency: 'DOP',
            }).format(order.total),
            formattedDate: new Date(order.createdAt).toLocaleDateString(
                'es-DO'
            ),
        }));

        return res.render('delivery/dashboard', {
            title: 'Panel de repartidor',
            orders: formattedOrders,
            activeOrders: activeOrders.length,
            completedOrders: completedOrders.length,
            totalOrders: orders.length,
            hasActiveOrders: activeOrders.length > 0,
        });

    } catch (error) {
        console.error('Error al cargar el panel de delivery:', error);

        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar el panel del repartidor.',
        });
    }
};

module.exports = {
    showDeliveryDashboard,
};