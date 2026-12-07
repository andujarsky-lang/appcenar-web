const { buildImageUrl } = require('../utils/imageUrl');
const { formatCurrency } = require('./formatters');

const toCommerceTypeView = (commerceType) => ({
    ...commerceType,
    iconUrl: buildImageUrl(commerceType.icon),
});

const toCommerceView = (commerce) => ({
    ...commerce,
    logoUrl: buildImageUrl(commerce.logo),
});

/** Resumen del pedido en curso (tarjeta "Mi pedido"). */
const toCartView = (cart) => {
    const items = (cart?.items || []).map((item) => ({
        ...item,
        imageUrl: buildImageUrl(item.image),
        formattedPrice: formatCurrency(item.price),
    }));
    const subtotal = items.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
    );

    return {
        commerceId: cart?.commerceId || null,
        commerceName: cart?.commerceName || null,
        items,
        hasItems: items.length > 0,
        formattedSubtotal: formatCurrency(subtotal),
    };
};

/**
 * Catálogo con la tarjeta del pedido: los productos ya agregados no
 * vuelven a mostrar el botón de agregar.
 */
const toCatalogView = ({ commerce, categories }, cart) => {
    const isSameCommerce =
        String(cart?.commerceId || '') === String(commerce._id);
    const cartProductIds = new Set(
        isSameCommerce ? cart.items.map((item) => String(item.productId)) : [],
    );

    return {
        commerce: toCommerceView(commerce),
        categories: categories.map((category) => ({
            ...category,
            products: category.products.map((product) => ({
                ...product,
                imageUrl: buildImageUrl(product.image),
                formattedPrice: formatCurrency(product.price),
                isInCart: cartProductIds.has(String(product._id)),
            })),
        })),
        cart: isSameCommerce ? toCartView(cart) : toCartView(null),
        otherCommerceCart:
            cart?.commerceId && !isSameCommerce ? toCartView(cart) : null,
    };
};

module.exports = {
    toCatalogView,
    toCommerceTypeView,
    toCommerceView,
};
