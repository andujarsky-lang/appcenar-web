const { toCatalogView } = require('../presenters/catalogPresenter');
const catalogService = require('../services/clientCatalogService');
const { renderError } = require('../utils/errorView');

const showProductsByCommerce = async (req, res) => {
    try {
        const catalog = await catalogService.getCommerceCatalog(
            req.params.commerceId,
        );
        const view = toCatalogView(catalog, req.session.cart);

        return res.render('client/products', {
            title: `${view.commerce.name}`,
            user: req.session.user,
            ...view,
        });
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible cargar los productos del comercio.',
        );
    }
};

module.exports = {
    showProductsByCommerce,
};
