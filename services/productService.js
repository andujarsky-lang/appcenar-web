const { get, post, put, del } = require('./apiService');

// Obtener los productos del comercio autenticado.
const getProducts = (params = {}) => {
    const query = new URLSearchParams(params).toString();

    return get(`/products${query ? `?${query}` : ''}`);
};

// Obtener un producto por su ID.
const getProductById = (productId) => {
    return get(`/products/${encodeURIComponent(productId)}`);
};

// Crear un producto.
const createProduct = (productData) => {
    return post('/products', productData);
};

// Actualizar un producto.
const updateProduct = (productId, productData) => {
    return put(
        `/products/${encodeURIComponent(productId)}`,
        productData
    );
};

// Eliminar un producto.
const deleteProduct = (productId) => {
    return del(`/products/${encodeURIComponent(productId)}`);
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
};
