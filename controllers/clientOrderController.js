const { toCommerceView } = require('../presenters/catalogPresenter');
const { formatCurrency } = require('../presenters/formatters');
const { toOrderView } = require('../presenters/orderPresenter');
const { hasItems } = require('../services/cartService');
const orderService = require('../services/clientOrderService');
const { buildImageUrl } = require('../utils/imageUrl');
const { flashError, renderError } = require('../utils/errorView');
const { sessionUserId } = require('../utils/sessionUser');

// Pantalla para elegir la dirección y confirmar el pedido.
const showCheckout = async (req, res) => {
    if (!hasItems(req.session.cart)) {
        return res.redirect('/client/cart');
    }

    try {
        const checkout = await orderService.getCheckout(
            sessionUserId(req),
            req.session.cart,
        );

        return res.render('client/checkout', {
            title: 'Confirmar pedido',
            user: req.session.user,
            commerce: toCommerceView(checkout.commerce),
            addresses: checkout.addresses,
            items: checkout.items.map((item) => ({
                ...item,
                imageUrl: buildImageUrl(item.image),
                formattedPrice: formatCurrency(item.unitPrice),
            })),
            itbisPercentage: checkout.totals.itbisPercentage,
            subtotal: formatCurrency(checkout.totals.subtotal),
            itbisAmount: formatCurrency(checkout.totals.itbisAmount),
            total: formatCurrency(checkout.totals.total),
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible preparar tu pedido.');
    }
};

// Crea el pedido (estado Pendiente) y vuelve al home del cliente.
const createOrder = async (req, res) => {
    try {
        await orderService.createOrder(
            sessionUserId(req),
            req.session.cart,
            req.body.addressId,
        );

        req.session.cart = null;
        req.session.flashSuccess =
            'Tu pedido fue creado y está pendiente de asignación.';

        return res.redirect('/client/home');
    } catch (error) {
        flashError(req, error, 'No fue posible crear tu pedido.');

        return res.redirect('/client/checkout');
    }
};

const showOrders = async (req, res) => {
    try {
        const orders = await orderService.listOrders(sessionUserId(req));

        return res.render('client/orders', {
            title: 'Mis pedidos',
            user: req.session.user,
            orders: orders.map(toOrderView),
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar tus pedidos.');
    }
};

const showOrderDetail = async (req, res) => {
    try {
        const order = await orderService.getOrder(
            sessionUserId(req),
            req.params.orderId,
        );

        return res.render('client/order-detail', {
            title: 'Detalle del pedido',
            user: req.session.user,
            order: toOrderView(order),
        });
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible cargar el detalle del pedido.',
        );
    }
};

module.exports = {
    createOrder,
    showCheckout,
    showOrderDetail,
    showOrders,
};
