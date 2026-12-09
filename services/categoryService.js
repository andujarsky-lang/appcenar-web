const { get, post, put, del } = require('./apiService');
const { withQuery } = require('./orderService');

const categoryBody = (data) => ({
    name: data.name,
    description: data.description,
});

// Categorías del comercio autenticado, ordenadas por nombre.
const getCategories = () =>
    get(
        withQuery('/categories', {
            page: 1,
            pageSize: 100,
            sortBy: 'name',
            sortDirection: 'asc',
        }),
    );

const getCategoryById = (categoryId) =>
    get(`/categories/${encodeURIComponent(categoryId)}`);

const createCategory = (data) => post('/categories', categoryBody(data));

const updateCategory = (categoryId, data) =>
    put(`/categories/${encodeURIComponent(categoryId)}`, categoryBody(data));

const deleteCategory = (categoryId) =>
    del(`/categories/${encodeURIComponent(categoryId)}`);

module.exports = {
    createCategory,
    deleteCategory,
    getCategories,
    getCategoryById,
    updateCategory,
};
