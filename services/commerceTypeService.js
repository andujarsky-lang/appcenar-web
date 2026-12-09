const mongoose = require('mongoose');
const { Commerce } = require('../models');
const { toFormData } = require('../utils/formData');
const { get, post, put, del } = require('./apiService');

const commerceTypeForm = (data, iconFile) =>
    toFormData(
        { name: data.name?.trim(), description: data.description?.trim() },
        { icon: iconFile },
    );

const listCommerceTypes = (parameters = {}) => {
    const query = new URLSearchParams(
        Object.entries(parameters).filter(
            ([, value]) => value !== undefined && value !== null && value !== '',
        ),
    );

    return get(`/admin/commerce-types?${query}`);
};

const getCommerceType = async (id) =>
    (await get(`/admin/commerce-types/${encodeURIComponent(id)}`)).data;

const createCommerceType = (data, iconFile) =>
    post('/admin/commerce-types', commerceTypeForm(data, iconFile));

// En edición el icono es opcional.
const updateCommerceType = (id, data, iconFile) =>
    put(
        `/admin/commerce-types/${encodeURIComponent(id)}`,
        commerceTypeForm(data, iconFile),
    );

// Eliminación en cascada: el API borra los comercios y todo lo relacionado.
const deleteCommerceType = (id) =>
    del(`/admin/commerce-types/${encodeURIComponent(id)}`);

/** Cantidad de comercios de cada tipo (mapa id -> cantidad). */
const countCommercesByType = async (commerceTypeIds) => {
    if (commerceTypeIds.length === 0) {
        return new Map();
    }

    const counts = await Commerce.aggregate([
        {
            $match: {
                commerceType: {
                    $in: commerceTypeIds.map(
                        (id) => new mongoose.Types.ObjectId(id),
                    ),
                },
            },
        },
        { $group: { _id: '$commerceType', total: { $sum: 1 } } },
    ]);

    return new Map(counts.map((item) => [String(item._id), item.total]));
};

module.exports = {
    countCommercesByType,
    createCommerceType,
    deleteCommerceType,
    getCommerceType,
    listCommerceTypes,
    updateCommerceType,
};
