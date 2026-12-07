const { buildImageUrl } = require('../utils/imageUrl');
const { formatCurrency } = require('./formatters');

const toProductView = (product) => ({
    ...product,
    imageUrl: buildImageUrl(product.image),
    formattedPrice: formatCurrency(product.price),
});

// Categorías para el select del formulario, marcando la seleccionada.
const toCategoryOptions = (categories, selectedId) =>
    categories.map((category) => ({
        ...category,
        selected: category.id === selectedId,
    }));

module.exports = {
    toCategoryOptions,
    toProductView,
};
