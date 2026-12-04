const { get, post, put, del } = require('./apiService');

// Obtener las categorías del comercio autenticado.
const getCategories = (params = {}) => {
    const query = new URLSearchParams(params).toString();

    return get(`/categories${query ? `?${query}` : ''}`);
};

// Obtener una categoría por su ID.
const getCategoryById = (categoryId) => {
    return get(`/categories/${encodeURIComponent(categoryId)}`);
};

// Crear una categoría.
const createCategory = (categoryData) => {
    return post('/categories', categoryData);
};

// Actualizar una categoría.
const updateCategory = (categoryId, categoryData) => {
    return put(
        `/categories/${encodeURIComponent(categoryId)}`,
        categoryData
    );
};

// Eliminar una categoría.
const deleteCategory = (categoryId) => {
    return del(`/categories/${encodeURIComponent(categoryId)}`);
};

module.exports = {
    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
};