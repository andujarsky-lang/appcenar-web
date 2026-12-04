const mongoose = require('mongoose');

const config = require('../config/environment');

const apiOrigin = new URL(config.apiBaseUrl).origin;

const buildImageUrl = (image) => {
    if (!image) return null;

    if (/^https?:\/\//i.test(image)) {
        return image;
    }

    return `${apiOrigin}${image.startsWith('/') ? '' : '/'}${image}`;
};

const {
    Product,
    Commerce,
    User,
    Role,
} = require('../models');

// Obtener el identificador del cliente autenticado.
const getClientId = (req) => {
    const clientId = req.session.user?._id || req.session.user?.id;

    if (!clientId || !mongoose.Types.ObjectId.isValid(clientId)) {
        return null;
    }

    return clientId;
};

// Validar que el identificador sea un ObjectId válido.
const isValidObjectId = (id) => {
    return mongoose.Types.ObjectId.isValid(id);
};

// Obtener el carrito de la sesión.
const getCart = (req) => {
    if (!req.session.cart) {
        req.session.cart = {
            commerceId: null,
            commerceName: null,
            items: [],
        };
    }

    return req.session.cart;
};

// Comprobar que el comercio exista y esté disponible.
const getAvailableCommerce = async (commerceId) => {
    if (!isValidObjectId(commerceId)) {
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

// Mostrar el carrito.
const showCart = (req, res) => {
    try {
        const cart = req.session.cart || {
            commerceId: null,
            commerceName: null,
            items: [],
        };

        // Calcular el importe de cada producto.
       const items = cart.items.map((item) => ({
    ...item,
    imageUrl: buildImageUrl(item.image),
    lineTotal: (item.price * item.quantity).toFixed(2),
}));

        // Calcular el subtotal.
        const subtotal = cart.items.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        return res.render('client/cart', {
            title: 'Mi carrito | AppCenar',
            user: req.session.user,
            cart: {
                ...cart,
                items,
            },
            subtotal: subtotal.toFixed(2),
        });

    } catch (error) {
        console.error('Error al mostrar el carrito:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar el carrito.',
        });
    }
};

// Agregar un producto al carrito.
const addToCart = async (req, res) => {
    try {
        const clientId = getClientId(req);

        const { productId } = req.params;
        const { commerceId } = req.body;

        // Validar cliente.
        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        // Validar identificadores.
        if (
            !isValidObjectId(productId) ||
            !isValidObjectId(commerceId)
        ) {
            return res.status(400).render('error', {
                title: 'Datos inválidos',
                message: 'El producto o comercio no es válido.',
            });
        }

        // Comprobar disponibilidad del comercio.
        const commerce = await getAvailableCommerce(commerceId);

        // Buscar el producto activo perteneciente al comercio.
        const product = await Product.findOne({
            _id: productId,
            commerce: commerceId,
            isActive: true,
        }).lean();

        if (!product) {
            return res.status(404).render('error', {
                title: 'Producto no encontrado',
                message: 'El producto no está disponible.',
            });
        }

        // Obtener o inicializar el carrito.
        const cart = getCart(req);

        // Evitar mezclar productos de distintos comercios.
        if (
            cart.commerceId &&
            cart.commerceId.toString() !== commerceId.toString()
        ) {
            return res.status(400).render('error', {
                title: 'Carrito de otro comercio',
                message: 'Debes vaciar el carrito antes de elegir otro comercio.',
            });
        }

        // Asociar el carrito al comercio seleccionado.
        if (!cart.commerceId) {
            cart.commerceId = commerceId;
            cart.commerceName = commerce.name;
        }

        // Buscar si el producto ya existe en el carrito.
        const existingItem = cart.items.find(
            (item) => item.productId.toString() === productId.toString()
        );

        if (existingItem) {

            // Limitar la cantidad máxima.
            if (existingItem.quantity >= 99) {
                return res.status(400).render('error', {
                    title: 'Cantidad máxima alcanzada',
                    message: 'No puedes agregar más de 99 unidades del mismo producto.',
                });
            }

            existingItem.quantity += 1;

        } else {

            // Agregar un producto nuevo.
            cart.items.push({
                productId: product._id.toString(),
                name: product.name,
                image: product.image,
                price: product.price,
                quantity: 1,
            });
        }

        req.session.flashSuccess = existingItem
    ? `Se actualizó la cantidad de ${product.name} en tu carrito.`
    : `${product.name} se agregó al carrito correctamente.`;

return res.redirect(
    `/client/commerces/${commerceId}/products`
);

    } catch (error) {
        console.error('Error al agregar al carrito:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: error.message || 'No fue posible agregar el producto.',
        });
    }
};

// Actualizar la cantidad de un producto.
const updateCartItem = (req, res) => {
    try {
        const clientId = getClientId(req);

        const { productId } = req.params;
        const quantity = Number(req.body.quantity);

        const cart = req.session.cart;

        // Validar cliente.
        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        // Comprobar carrito.
        if (!cart || !Array.isArray(cart.items)) {
            return res.redirect('/client/cart');
        }

        // Validar identificador.
        if (!isValidObjectId(productId)) {
            return res.status(400).render('error', {
                title: 'Identificador inválido',
                message: 'El identificador del producto no es válido.',
            });
        }

        // Validar cantidad.
        if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 99
        ) {
            return res.status(400).render('error', {
                title: 'Cantidad inválida',
                message: 'La cantidad debe ser un número entero entre 1 y 99.',
            });
        }

        // Buscar producto en el carrito.
        const item = cart.items.find(
            (item) => item.productId.toString() === productId.toString()
        );

        if (!item) {
            return res.status(404).render('error', {
                title: 'Producto no encontrado',
                message: 'El producto no está en tu carrito.',
            });
        }

        // Actualizar cantidad.
        item.quantity = quantity;

        return res.redirect('/client/cart');

    } catch (error) {
        console.error('Error al actualizar el carrito:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible actualizar la cantidad.',
        });
    }
};

// Eliminar un producto del carrito.
const removeCartItem = (req, res) => {
    try {
        const clientId = getClientId(req);

        const { productId } = req.params;
        const cart = req.session.cart;

        // Validar cliente.
        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        if (!cart || !Array.isArray(cart.items)) {
            return res.redirect('/client/cart');
        }

        // Validar identificador.
        if (!isValidObjectId(productId)) {
            return res.status(400).render('error', {
                title: 'Identificador inválido',
                message: 'El identificador del producto no es válido.',
            });
        }

        // Eliminar producto seleccionado.
        cart.items = cart.items.filter(
            (item) => item.productId.toString() !== productId.toString()
        );

        // Vaciar completamente el carrito si no quedan productos.
        if (cart.items.length === 0) {
            req.session.cart = null;
        }

        return res.redirect('/client/cart');

    } catch (error) {
        console.error('Error al eliminar el producto:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible eliminar el producto.',
        });
    }
};

// Vaciar completamente el carrito.
const clearCart = (req, res) => {
    try {
        const clientId = getClientId(req);

        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        req.session.cart = null;

        return res.redirect('/client/cart');

    } catch (error) {
        console.error('Error al vaciar el carrito:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible vaciar el carrito.',
        });
    }
};

module.exports = {
    showCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
};