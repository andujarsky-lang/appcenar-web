const mongoose = require('mongoose');
const config = require('../config/environment');
const { Commerce } = require('../models');
const service = require('../services/commerceTypeService');
const { paginationView } = require('../utils/adminPagination');
const {
    commerceTypeApiParams,
    commerceTypeQuery,
} = require('../utils/commerceTypeQuery');

const apiOrigin = config.apiBaseUrl.replace(/\/api\/?$/, '');

const iconUrl = (icon) => (icon ? `${apiOrigin}${icon}` : null);

const renderFailure = (res, error, message) => {
    console.error(message, error);

    return res.status(error.status || 500).render('error', {
        title: 'Error',
        message: error.data?.message || message,
    });
};

const commerceCounts = async (commerceTypes) => {
    if (commerceTypes.length === 0) {
        return new Map();
    }

    const counts = await Commerce.aggregate([
        {
            $match: {
                commerceType: {
                    $in: commerceTypes.map(
                        (type) => new mongoose.Types.ObjectId(type.id),
                    ),
                },
            },
        },
        { $group: { _id: '$commerceType', total: { $sum: 1 } } },
    ]);

    return new Map(
        counts.map((item) => [item._id.toString(), item.total]),
    );
};

const showCommerceTypes = async (req, res) => {
    try {
        const query = commerceTypeQuery(req.query);
        const result = await service.listCommerceTypes(
            commerceTypeApiParams(query),
        );
        const counts = await commerceCounts(result.data);
        const commerceTypes = result.data.map((type) => ({
            ...type,
            iconUrl: iconUrl(type.icon),
            createdAtLabel: new Date(type.createdAt).toLocaleDateString(
                'es-DO',
                {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                },
            ),
            commerceCount: counts.get(type.id) || 0,
            statusLabel: type.isActive ? 'Activo' : 'Inactivo',
            statusClass: type.isActive ? 'success' : 'secondary',
            nextStatus: type.isActive ? 'false' : 'true',
            actionLabel: type.isActive ? 'Inactivar' : 'Activar',
            actionClass: type.isActive ? 'outline-danger' : 'success',
        }));

        return res.render('admin/commerce-types', {
            title: 'Tipos de comercio',
            pageTitle: 'Tipos de comercio',
            commerceTypes,
            hasCommerceTypes: commerceTypes.length > 0,
            filters: {
                ...query,
                statusAll: query.status === 'all',
                statusActive: query.status === 'active',
                statusInactive: query.status === 'inactive',
                sortName: query.sortBy === 'name',
                sortCreatedAt: query.sortBy === 'createdAt',
                directionAsc: query.sortDirection === 'asc',
                directionDesc: query.sortDirection === 'desc',
            },
            pagination: paginationView({
                baseUrl: '/admin/commerce-types',
                page: result.pagination.page,
                pageSize: result.pagination.pageSize,
                totalItems: result.pagination.totalItems,
                query: {
                    search: query.search,
                    status: query.status,
                    sortBy: query.sortBy,
                    sortDirection: query.sortDirection,
                },
            }),
            message: req.query.message,
            messageType:
                req.query.result === 'error' ? 'danger' : 'success',
        });
    } catch (error) {
        return renderFailure(
            res,
            error,
            'No fue posible cargar los tipos de comercio.',
        );
    }
};

const renderForm = (res, { mode, type, error, status = 200 }) =>
    res.status(status).render('admin/commerce-type-form', {
        title:
            mode === 'create'
                ? 'Crear tipo de comercio'
                : 'Editar tipo de comercio',
        pageTitle:
            mode === 'create'
                ? 'Crear tipo de comercio'
                : 'Editar tipo de comercio',
        formAction:
            mode === 'create'
                ? '/admin/commerce-types'
                : `/admin/commerce-types/${type.id}`,
        submitLabel:
            mode === 'create'
                ? 'Crear tipo de comercio'
                : 'Guardar cambios',
        isCreate: mode === 'create',
        type,
        error,
    });

const showCreateCommerceType = (req, res) =>
    renderForm(res, {
        mode: 'create',
        type: { name: '', description: '', iconUrl: null },
    });

const createCommerceType = async (req, res) => {
    const values = {
        name: req.body.name?.trim() || '',
        description: req.body.description?.trim() || '',
        iconUrl: null,
    };

    if (req.uploadError) {
        return renderForm(res, {
            mode: 'create',
            type: values,
            error: req.uploadError.message,
            status: 400,
        });
    }

    if (!req.file) {
        return renderForm(res, {
            mode: 'create',
            type: values,
            error: 'Selecciona un icono para el tipo de comercio.',
            status: 400,
        });
    }

    try {
        const formData = new FormData();
        formData.append('name', values.name);
        formData.append('description', values.description);
        formData.append(
            'icon',
            new Blob([req.file.buffer], { type: req.file.mimetype }),
            req.file.originalname,
        );

        await service.createCommerceType(formData);

        return res.redirect(
            `/admin/commerce-types?message=${encodeURIComponent(
                `El tipo de comercio ${values.name} fue creado.`,
            )}`,
        );
    } catch (error) {
        return renderForm(res, {
            mode: 'create',
            type: values,
            error:
                error.status === 409
                    ? 'Ya existe un tipo de comercio con ese nombre.'
                    : error.data?.message || error.message,
            status: error.status || 500,
        });
    }
};

const showEditCommerceType = async (req, res) => {
    try {
        const { data } = await service.getCommerceType(req.params.id);

        return renderForm(res, {
            mode: 'edit',
            type: {
                ...data,
                iconUrl: iconUrl(data.icon),
            },
        });
    } catch (error) {
        return renderFailure(
            res,
            error,
            'No fue posible cargar el tipo de comercio.',
        );
    }
};

const updateCommerceType = async (req, res) => {
    let current;

    try {
        current = (await service.getCommerceType(req.params.id)).data;
    } catch (error) {
        return renderFailure(
            res,
            error,
            'No fue posible cargar el tipo de comercio.',
        );
    }

    const values = {
        ...current,
        name: req.body.name?.trim() || '',
        description: req.body.description?.trim() || '',
        iconUrl: iconUrl(current.icon),
    };

    if (req.uploadError) {
        return renderForm(res, {
            mode: 'edit',
            type: values,
            error: req.uploadError.message,
            status: 400,
        });
    }

    try {
        const formData = new FormData();
        formData.append('name', values.name);
        formData.append('description', values.description);

        if (req.file) {
            formData.append(
                'icon',
                new Blob([req.file.buffer], { type: req.file.mimetype }),
                req.file.originalname,
            );
        }

        await service.updateCommerceType(req.params.id, formData);

        return res.redirect(
            `/admin/commerce-types?message=${encodeURIComponent(
                `El tipo de comercio ${values.name} fue actualizado.`,
            )}`,
        );
    } catch (error) {
        return renderForm(res, {
            mode: 'edit',
            type: values,
            error:
                error.status === 409
                    ? 'Ya existe un tipo de comercio con ese nombre.'
                    : error.data?.message || error.message,
            status: error.status || 500,
        });
    }
};

const deleteCommerceType = async (req, res) => {
    try {
        const { data } = await service.getCommerceType(req.params.id);
        const confirmation = String(req.body.confirmName || '').trim();

        if (confirmation.toLowerCase() !== data.name.trim().toLowerCase()) {
            return res.status(400).render('error', {
                title: 'Confirmación requerida',
                message:
                    'Escribe el nombre exacto del tipo de comercio para confirmar la eliminación.',
            });
        }

        await service.deleteCommerceType(req.params.id);

        return res.redirect(
            `/admin/commerce-types?message=${encodeURIComponent(
                `El tipo de comercio ${data.name} y sus comercios relacionados fueron eliminados.`,
            )}`,
        );
    } catch (error) {
        return renderFailure(
            res,
            error,
            'No fue posible eliminar el tipo de comercio.',
        );
    }
};

module.exports = {
    createCommerceType,
    deleteCommerceType,
    showCommerceTypes,
    showCreateCommerceType,
    showEditCommerceType,
    updateCommerceType,
};
