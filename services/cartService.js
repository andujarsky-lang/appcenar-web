const AppError = require('../utils/AppError');
const {
    findActiveProduct,
    findAvailableCommerce,
} = require('./clientCatalogService');

/*
 * El pedido en curso vive en la sesión. Según el requerimiento, solo
 * contiene productos de un comercio y una unidad de cada producto.
 */

const emptyCart = () => ({ commerceId: null, commerceName: null, items: [] });

const hasItems = (cart) => Boolean(cart?.commerceId && cart.items?.length);

const containsProduct = (cart, productId) =>
    (cart?.items || []).some(
        (item) => String(item.productId) === String(productId),
    );

/** Agrega el producto y devuelve el carrito actualizado con un mensaje. */
const addProduct = async (currentCart, commerceId, productId) => {
    const cart = hasItems(currentCart) ? currentCart : emptyCart();

    if (cart.commerceId && String(cart.commerceId) !== String(commerceId)) {
        throw new AppError(
            400,
            `Ya tienes un pedido en curso con ${cart.commerceName}. Vacíalo antes de elegir otro comercio.`,
        );
    }

    if (containsProduct(cart, productId)) {
        throw new AppError(400, 'Este producto ya está en tu pedido.');
    }

    const commerce = await findAvailableCommerce(commerceId);
    const product = await findActiveProduct(commerceId, productId);

    return {
        cart: {
            commerceId: String(commerce._id),
            commerceName: commerce.name,
            items: [
                ...cart.items,
                {
                    productId: String(product._id),
                    name: product.name,
                    image: product.image,
                    price: product.price,
                    quantity: 1,
                },
            ],
        },
        message: `${product.name} se agregó a tu pedido.`,
    };
};

// Quita un producto; devuelve null cuando el pedido queda vacío.
const removeProduct = (cart, productId) => {
    if (!cart) {
        return null;
    }

    const items = cart.items.filter(
        (item) => String(item.productId) !== String(productId),
    );

    return items.length > 0 ? { ...cart, items } : null;
};

module.exports = {
    addProduct,
    hasItems,
    removeProduct,
};
