const { toFormData } = require('../utils/formData');
const { get, post, put, del } = require('./apiService');
const { withQuery } = require('./orderService');

const PRODUCT_FIELDS = ['name', 'description', 'price', 'categoryId'];

const productForm = (data, imageFile) =>
    toFormData(
        Object.fromEntries(PRODUCT_FIELDS.map((field) => [field, data[field]])),
        { image: imageFile },
    );

// Productos del comercio autenticado, del más reciente al más antiguo.
const getProducts = () =>
    get(
        withQuery('/products', {
            page: 1,
            pageSize: 100,
            sortBy: 'createdAt',
            sortDirection: 'desc',
        }),
    );

const getProductById = (productId) =>
    get(`/products/${encodeURIComponent(productId)}`);

const createProduct = (data, imageFile) =>
    post('/products', productForm(data, imageFile));

// En edición la imagen es opcional.
const updateProduct = (productId, data, imageFile) =>
    put(
        `/products/${encodeURIComponent(productId)}`,
        productForm(data, imageFile),
    );

const deleteProduct = (productId) =>
    del(`/products/${encodeURIComponent(productId)}`);

module.exports = {
    createProduct,
    deleteProduct,
    getProductById,
    getProducts,
    updateProduct,
};
