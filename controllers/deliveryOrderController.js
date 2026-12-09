const { toDeliveryOrderView } = require('../presenters/orderPresenter');
const deliveryOrderService = require('../services/deliveryOrderService');
const { flashError, renderError } = require('../utils/errorView');

const showDeliveryOrders = async (req, res) => {
    try {
        const response = await deliveryOrderService.getDeliveryOrders();

        return res.render('delivery/orders', {
            title: 'Mis entregas',
            orders: (response.data || []).map(toDeliveryOrderView),
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar tus entregas.');
    }
};

// El API solo incluye la dirección mientras el pedido está en proceso.
const showDeliveryOrderDetail = async (req, res) => {
    try {
        const { data: order } =
            await deliveryOrderService.getDeliveryOrderById(req.params.id);

        return res.render('delivery/order-detail', {
            title: 'Detalle de entrega',
            order: toDeliveryOrderView(order),
        });
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible cargar el detalle de la entrega.',
            error.status === 404 ? 'Entrega no encontrada' : 'Error',
        );
    }
};

const completeDelivery = async (req, res) => {
    try {
        await deliveryOrderService.completeDeliveryOrder(req.params.id);
        req.session.flashSuccess = 'Entrega completada correctamente.';
    } catch (error) {
        flashError(req, error, 'No fue posible completar la entrega.');
    }

    return res.redirect(`/delivery/orders/${req.params.id}`);
};

module.exports = {
    completeDelivery,
    showDeliveryOrderDetail,
    showDeliveryOrders,
};
