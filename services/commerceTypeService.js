const { get, post, put, del } = require('./apiService');

const listCommerceTypes = (parameters = {}) => {
    const query = new URLSearchParams();

    Object.entries(parameters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            query.set(key, String(value));
        }
    });

    return get(`/admin/commerce-types?${query.toString()}`);
};

const getCommerceType = (id) => get(`/admin/commerce-types/${id}`);

const createCommerceType = (formData) =>
    post('/admin/commerce-types', formData);

const updateCommerceType = (id, formData) =>
    put(`/admin/commerce-types/${id}`, formData);

const deleteCommerceType = (id) =>
    del(`/admin/commerce-types/${id}`);

module.exports = {
    createCommerceType,
    deleteCommerceType,
    getCommerceType,
    listCommerceTypes,
    updateCommerceType,
};
