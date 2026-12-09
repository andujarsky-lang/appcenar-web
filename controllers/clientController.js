const { toCommerceTypeView } = require('../presenters/catalogPresenter');
const catalogService = require('../services/clientCatalogService');
const { renderError } = require('../utils/errorView');

const showClientHome = async (req, res) => {
    try {
        const commerceTypes = await catalogService.listActiveCommerceTypes();

        return res.render('client/home', {
            title: 'Inicio',
            user: req.session.user,
            commerceTypes: commerceTypes.map(toCommerceTypeView),
        });
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible cargar los tipos de comercio.',
        );
    }
};

module.exports = {
    showClientHome,
};
