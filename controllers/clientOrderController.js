const mongoose = require('mongoose');

const {
    Address,
    Commerce,
    Configuration,
    Order,
    Product,
    User,
    Role,
} = require('../models');

const { ORDER_STATUSES } = require('../constants/domain');

// Obtener el identificador del cliente autenticado.
const getClientId = (req) => {
    const clientId = req.session.user?._id || req.session.user?.id;

    if (!clientId || !mongoose.Types.ObjectId.isValid(clientId)) {
        return null;
    }

    return clientId;
};

// Obtener el porcentaje de ITBIS configurado.
const getItbisPercentage = async () => {
    const configuration = await Configuration.findOne({
        key: 'ITBIS',
    }).lean();

    if (
        !configuration ||
        configuration.type !== 'number' ||
        typeof configuration.value !== 'number' ||
        !Number.isFinite(configuration.value) ||
        configuration.value < 0 ||
        configuration.value > 100
    ) {
        throw new Error('La configuración del ITBIS no es válida.');
    }

    return configuration.value;
};

// Buscar y validar la dirección del cliente.
const getClientAddress = async (addressId, clientId) => {
    if (!mongoose.Types.ObjectId.isValid(addressId)) {
        throw new Error('El identificador de la dirección no es válido.');
    }

    const address = await Address.findOne({
        _id: addressId,
        client: clientId,
    }).lean();

    if (!address) {
        throw new Error('La dirección no existe o no pertenece al cliente.');
    }

    return address;
};

// Buscar y validar el comercio.
const getAvailableCommerce = async (commerceId) => {
    if (!mongoose.Types.ObjectId.isValid(commerceId)) {
        throw new Error('El identificador del comercio no es válido.');
    }

    const commerce = await Commerce.findById(commerceId).lean();

    if (!commerce) {
        throw new Error('El comercio no existe.');
    }

    // Obtener el ObjectId correspondiente al rol Commerce.
    const commerceRole = await Role.findOne({
        name: 'Commerce',
    }).select('_id').lean();

    if (!commerceRole) {
        throw new Error('No se encontró el rol Commerce.');
    }

    // Verificar que el propietario tenga ese rol y esté activo.
    const commerceOwner = await User.findOne({
        _id: commerce.user,
        role: commerceRole._id,
        isActive: true,
    }).select('_id').lean();

    if (!commerceOwner) {
        throw new Error('El comercio no está disponible.');
    }

    return commerce;
};

// Consultar y validar los productos del carrito.
const getValidatedOrderItems = async (cart, commerceId) => {
    if (!Array.isArray(cart.items) || cart.items.length === 0) {
        throw new Error('El carrito está vacío.');
    }

    const orderItems = [];
    
    for (const cartItem of cart.items) {
        if (
            !mongoose.Types.ObjectId.isValid(cartItem.productId) ||
            !Number.isInteger(cartItem.quantity) ||
            cartItem.quantity < 1 ||
            cartItem.quantity > 99
        ) {
            throw new Error('Hay productos o cantidades inválidas en el carrito.');
        }

        const product = await Product.findOne({
            _id: cartItem.productId,
            commerce: commerceId,
            isActive: true,
        }).lean();

        if (!product) {
            throw new Error(
                `El producto "${cartItem.name}" ya no está disponible.`
            );
        }

        const unitPrice = product.price;
        const lineTotal = Number(
            (unitPrice * cartItem.quantity).toFixed(2)
        );

        orderItems.push({
            product: product._id,
            name: product.name,
            image: product.image,
            unitPrice,
            quantity: cartItem.quantity,
            lineTotal,
        });
    }

    return orderItems;
};

// Crear un pedido para el cliente.
const createOrder = async (req, res) => {
    try {
        const clientId = getClientId(req);

        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        const cart = req.session.cart;
        const { addressId } = req.body;

        if (!cart || !cart.commerceId || !cart.items?.length) {
            return res.status(400).render('error', {
                title: 'Carrito vacío',
                message: 'Agrega productos antes de confirmar tu pedido.',
            });
        }

        // Validar la dirección seleccionada.
        const address = await getClientAddress(addressId, clientId);

        // Validar el comercio.
        const commerce = await getAvailableCommerce(cart.commerceId);

        // Validar los productos y recuperar sus precios actuales.
        const orderItems = await getValidatedOrderItems(
            cart,
            commerce._id
        );

        // Obtener el porcentaje de ITBIS.
        const itbisPercentage = await getItbisPercentage();

        // Calcular el subtotal.
        const subtotal = Number(
            orderItems.reduce(
                (total, item) => total + item.lineTotal,
                0
            ).toFixed(2)
        );

        // Calcular el importe del ITBIS.
        const itbisAmount = Number(
            (subtotal * itbisPercentage / 100).toFixed(2)
        );

        // Calcular el total.
        const total = Number(
            (subtotal + itbisAmount).toFixed(2)
        );

        // Crear el pedido en MongoDB.
        const order = await Order.create({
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

            items: orderItems,

            status: ORDER_STATUSES.PENDING,

            subtotal,
            itbisPercentage,
            itbisAmount,
            total,
        });

        /// Vaciar el carrito después de guardar el pedido.
req.session.cart = null;

// Guardar los cambios de la sesión antes de redirigir.
return req.session.save((sessionError) => {
    if (sessionError) {
        console.error('Error al guardar la sesión:', sessionError);
    }

    return res.redirect(`/client/orders/${order._id}`);
});

   } catch (error) {
    console.error('Error al crear el pedido:', error);

    const isValidationError =
        error.name === 'ValidationError' ||
        error.name === 'CastError';

    const statusCode = isValidationError ? 400 : 500;

    return res.status(statusCode).render('error', {
        title: 'No se pudo crear el pedido',
        message: isValidationError
            ? error.message
            : 'Ocurrió un error interno al procesar tu pedido.',
    });
}
};

// Mostrar la pantalla de confirmación del pedido.
const showCheckout = async (req, res) => {
    try {
        const clientId = getClientId(req);

        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        const cart = req.session.cart;

        if (!cart || !cart.commerceId || !cart.items?.length) {
            return res.redirect('/client/cart');
        }

        // Consultar las direcciones del cliente.
        const addresses = await Address.find({
            client: clientId,
        })
            .sort({ createdAt: -1 })
            .lean();

            // Validar que el comercio siga disponible.
await getAvailableCommerce(cart.commerceId);

        // Validar nuevamente los productos y sus precios.
        const orderItems = await getValidatedOrderItems(
            cart,
            cart.commerceId
        );

        // Obtener el ITBIS configurado.
        const itbisPercentage = await getItbisPercentage();

        // Calcular subtotal.
        const subtotal = Number(
            orderItems.reduce(
                (total, item) => total + item.lineTotal,
                0
            ).toFixed(2)
        );

        // Calcular impuesto.
        const itbisAmount = Number(
            (subtotal * itbisPercentage / 100).toFixed(2)
        );

        // Calcular total.
        const total = Number(
            (subtotal + itbisAmount).toFixed(2)
        );

        // Preparar productos para la vista.
        const items = orderItems.map((item) => ({
            ...item,
            productId: item.product.toString(),
        }));

        return res.render('client/checkout', {
            title: 'Confirmar pedido | AppCenar',
            user: req.session.user,
            addresses,
            cart: {
                ...cart,
                items,
            },
            subtotal: subtotal.toFixed(2),
            itbisPercentage,
            itbisAmount: itbisAmount.toFixed(2),
            total: total.toFixed(2),
        });

    } catch (error) {
        console.error('Error al preparar la confirmación:', error);

        return res.status(400).render('error', {
            title: 'Error',
            message: error.message || 'No fue posible preparar tu pedido.',
        });
    }
};

// Mostrar el historial de pedidos del cliente.
const showOrders = async (req, res) => {
    try {
        const clientId = getClientId(req);

        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        const orders = await Order.find({
            client: clientId,
        })
            .populate('commerce', 'name')
            .sort({ createdAt: -1 })
            .lean();

        return res.render('client/orders', {
            title: 'Mis pedidos | AppCenar',
            user: req.session.user,
            orders,
        });

    } catch (error) {
        console.error('Error al consultar los pedidos:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar tus pedidos.',
        });
    }
};

// Mostrar el detalle de un pedido.
const showOrderDetail = async (req, res) => {
    try {
        const clientId = getClientId(req);
        const { orderId } = req.params;

        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).render('error', {
                title: 'Solicitud inválida',
                message: 'El identificador del pedido no es válido.',
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            client: clientId,
        })
            .populate('commerce', 'name')
            .lean();

        if (!order) {
            return res.status(404).render('error', {
                title: 'Pedido no encontrado',
                message: 'No se encontró el pedido solicitado.',
            });
        }

        return res.render('client/order-detail', {
            title: 'Detalle del pedido | AppCenar',
            user: req.session.user,
            order,
        });

    } catch (error) {
        console.error('Error al consultar el detalle del pedido:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar el detalle del pedido.',
        });
    }
};

module.exports = {
    showCheckout,
    createOrder,
    showOrders,
    showOrderDetail,
};