const { ORDER_STATUSES } = require('../constants/domain');
const { toDeliveryOrderView } = require('../presenters/orderPresenter');
const { getDeliveryOrders } = require('../services/deliveryOrderService');
const { renderError } = require('../utils/errorView');

const countByStatus = (orders, status) =>
    orders.filter((order) => order.status === status).length;

const showDeliveryDashboard = async (req, res) => {
    try {
        const response = await getDeliveryOrders();
        const orders = response.data || [];
        const activeOrders = countByStatus(orders, ORDER_STATUSES.IN_PROGRESS);

        return res.render('delivery/dashboard', {
            title: 'Panel de repartidor',
            orders: orders.map(toDeliveryOrderView),
            activeOrders,
            completedOrders: countByStatus(orders, ORDER_STATUSES.COMPLETED),
            totalOrders: orders.length,
            hasActiveOrders: activeOrders > 0,
        });
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible cargar el panel del repartidor.',
        );
    }
};

module.exports = {
    showDeliveryDashboard,
};
