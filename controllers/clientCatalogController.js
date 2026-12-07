const { toCommerceView } = require('../presenters/catalogPresenter');
const catalogService = require('../services/clientCatalogService');
const { renderError } = require('../utils/errorView');
const { sessionUserId } = require('../utils/sessionUser');

const showCommercesByType = async (req, res) => {
    const search = String(req.query.search || '').trim();

    try {
        const result = await catalogService.listCommercesByType(
            sessionUserId(req),
            req.params.commerceTypeId,
            search,
        );

        return res.render('client/commerces', {
            title: `${result.commerceType.name}`,
            user: req.session.user,
            commerceType: result.commerceType,
            commerces: result.commerces.map(toCommerceView),
            totalCommerces: result.totalCommerces,
            search,
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar los comercios.');
    }
};

module.exports = {
    showCommercesByType,
};
