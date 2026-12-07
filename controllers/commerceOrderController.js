const { toOrderView } = require('../presenters/orderPresenter');
const { getAccountProfile } = require('../services/accountProfileService');
const orderService = require('../services/orderService');
const { flashError, renderError } = require('../utils/errorView');

// Home del comercio: pedidos recibidos, del más reciente al más antiguo.
const showCommerceDashboard = async (req, res) => {
    try {
        const [ordersResponse, profile] = await Promise.all([
            orderService.getCommerceOrders(),
            getAccountProfile(),
        ]);
        const orders = (ordersResponse.data || []).map(toOrderView);

        return res.render('commerce/dashboard', {
            title: 'Pedidos del comercio',
            commerceName: profile.commerce.name,
            orders,
            totalOrders: orders.length,
        });
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible cargar los pedidos del comercio.',
        );
    }
};

const showCommerceOrderDetail = async (req, res) => {
    try {
        const { data: order } = await orderService.getCommerceOrderById(
            req.params.id,
        );

        return res.render('commerce/order-detail', {
            title: 'Detalle del pedido',
            order: toOrderView(order),
        });
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible cargar los detalles del pedido.',
        );
    }
};

const assignCommerceDelivery = async (req, res) => {
    try {
        await orderService.assignDelivery(req.params.id);
        req.session.flashSuccess =
            'Repartidor asignado correctamente. El pedido está en proceso.';
    } catch (error) {
        flashError(
            req,
            error,
            'No fue posible asignar un repartidor al pedido.',
        );
    }

    return res.redirect(`/commerce/orders/${req.params.id}`);
};

module.exports = {
    assignCommerceDelivery,
    showCommerceDashboard,
    showCommerceOrderDetail,
};
