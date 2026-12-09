const { CONFIGURATION_TYPES, ORDER_STATUSES } = require('../constants/domain');
const { Address, Configuration, Order } = require('../models');
const AppError = require('../utils/AppError');
const { hasItems } = require('./cartService');
const {
    findActiveProduct,
    findAvailableCommerce,
} = require('./clientCatalogService');
const { listAddresses } = require('./clientAddressService');

const roundMoney = (value) =>
    Math.round((Number(value) + Number.EPSILON) * 100) / 100;

/** subtotal = suma(precio * cantidad); total = subtotal + ITBIS. */
const calculateTotals = (items, itbisPercentage) => {
    const subtotal = roundMoney(
        items.reduce((total, item) => total + item.lineTotal, 0),
    );
    const itbisAmount = roundMoney((subtotal * itbisPercentage) / 100);

    return {
        subtotal,
        itbisPercentage,
        itbisAmount,
        total: roundMoney(subtotal + itbisAmount),
    };
};

// ITBIS vigente configurado por el administrador.
const getItbisPercentage = async () => {
    const configuration = await Configuration.findOne({ key: 'ITBIS' }).lean();
    const value = configuration?.value;

    if (
        configuration?.type !== CONFIGURATION_TYPES.NUMBER ||
        !Number.isFinite(value) ||
        value < 0 ||
        value > 100
    ) {
        throw new Error('La configuración del ITBIS no es válida.');
    }

    return value;
};

const assertCartHasItems = (cart) => {
    if (!hasItems(cart)) {
        throw new AppError(
            400,
            'Agrega productos antes de confirmar tu pedido.',
        );
    }
};

/**
 * Recalcula el carrito con los precios actuales: el comercio debe seguir
 * disponible y cada producto, activo.
 */
const priceCart = async (cart) => {
    assertCartHasItems(cart);

    const commerce = await findAvailableCommerce(cart.commerceId);
    const items = await Promise.all(
        cart.items.map(async (cartItem) => {
            const product = await findActiveProduct(
                commerce._id,
                cartItem.productId,
            ).catch(() => {
                throw new AppError(
                    400,
                    `El producto "${cartItem.name}" ya no está disponible.`,
                );
            });

            return {
                product: product._id,
                productId: String(product._id),
                name: product.name,
                image: product.image,
                unitPrice: product.price,
                quantity: cartItem.quantity,
                lineTotal: roundMoney(product.price * cartItem.quantity),
            };
        }),
    );

    return {
        commerce,
        items,
        totals: calculateTotals(items, await getItbisPercentage()),
    };
};

/** Datos de la pantalla de confirmación: direcciones y totales. */
const getCheckout = async (clientId, cart) => {
    const [pricedCart, addresses] = await Promise.all([
        priceCart(cart),
        listAddresses(clientId),
    ]);

    return { ...pricedCart, addresses };
};

/** Crea el pedido en estado Pending con la dirección elegida. */
const createOrder = async (clientId, cart, addressId) => {
    const address = await Address.findOne({
        _id: addressId,
        client: clientId,
    }).lean();

    if (!address) {
        throw new AppError(
            400,
            'Selecciona una dirección de entrega válida.',
        );
    }

    const { commerce, items, totals } = await priceCart(cart);

    return Order.create({
        client: clientId,
        commerce: commerce._id,
        address: address._id,
        addressSnapshot: {
            label: address.label,
            street: address.street,
            sector: address.sector,
            city: address.city,
            reference: address.reference,
        },
        items: items.map(({ productId, ...item }) => item),
        status: ORDER_STATUSES.PENDING,
        ...totals,
    });
};

const COMMERCE_FIELDS = 'name logo';

/** Pedidos del cliente, del más reciente al más antiguo. */
const listOrders = (clientId) =>
    Order.find({ client: clientId })
        .populate('commerce', COMMERCE_FIELDS)
        .sort({ createdAt: -1 })
        .lean();

const getOrder = async (clientId, orderId) => {
    const order = await Order.findOne({ _id: orderId, client: clientId })
        .populate('commerce', COMMERCE_FIELDS)
        .lean();

    if (!order) {
        throw new AppError(404, 'No se encontró el pedido solicitado.');
    }

    return order;
};

module.exports = {
    createOrder,
    getCheckout,
    getOrder,
    listOrders,
};
