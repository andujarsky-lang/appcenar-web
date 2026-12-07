const cartService = require('../services/cartService');
const { flashError } = require('../utils/errorView');

const catalogUrl = (commerceId) => `/client/commerces/${commerceId}/products`;

// El pedido en curso se muestra en la tarjeta del catálogo del comercio.
const showCart = (req, res) => {
    const cart = req.session.cart;

    if (cartService.hasItems(cart)) {
        return res.redirect(catalogUrl(cart.commerceId));
    }

    req.session.flashSuccess =
        'Tu pedido está vacío. Elige un comercio para empezar.';

    return res.redirect('/client/home');
};

const addToCart = async (req, res) => {
    const { commerceId } = req.body;

    try {
        const { cart, message } = await cartService.addProduct(
            req.session.cart,
            commerceId,
            req.params.productId,
        );

        req.session.cart = cart;
        req.session.flashSuccess = message;
    } catch (error) {
        flashError(req, error, 'No fue posible agregar el producto.');
    }

    return res.redirect(catalogUrl(commerceId));
};

const removeCartItem = (req, res) => {
    const commerceId = req.session.cart?.commerceId;

    req.session.cart = cartService.removeProduct(
        req.session.cart,
        req.params.productId,
    );

    return res.redirect(commerceId ? catalogUrl(commerceId) : '/client/home');
};

const clearCart = (req, res) => {
    const commerceId = req.session.cart?.commerceId;

    req.session.cart = null;
    req.session.flashSuccess = 'Se vació tu pedido.';

    return res.redirect(commerceId ? catalogUrl(commerceId) : '/client/home');
};

module.exports = {
    addToCart,
    clearCart,
    removeCartItem,
    showCart,
};
