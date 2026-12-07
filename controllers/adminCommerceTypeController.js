const { flashFromQuery } = require('../presenters/adminPresenter');
const {
    toCommerceTypeFormView,
    toCommerceTypeListView,
} = require('../presenters/commerceTypePresenter');
const service = require('../services/commerceTypeService');
const {
    commerceTypeApiParams,
    commerceTypeQuery,
} = require('../utils/commerceTypeQuery');
const { renderConfirmDelete } = require('../utils/confirmDelete');
const { describeError, renderError } = require('../utils/errorView');

const DUPLICATE_NAME = 'Ya existe un tipo de comercio con ese nombre.';

const withMessage = (message) =>
    `/admin/commerce-types?${new URLSearchParams({ message })}`;

const renderForm = (res, view, status = 200) =>
    res
        .status(status)
        .render('admin/commerce-type-form', toCommerceTypeFormView(view));

// Datos escritos por el usuario (se conserva el icono actual al editar).
const submittedType = async (req) => ({
    ...(req.params.id ? await service.getCommerceType(req.params.id) : {}),
    id: req.params.id,
    name: req.body.name || '',
    description: req.body.description || '',
});

// Vuelve a mostrar el formulario cuando falla la validación.
const renderCommerceTypeFormError = async (req, res, message) => {
    try {
        return renderForm(res, { type: await submittedType(req), error: message }, 400);
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar el tipo de comercio.');
    }
};

const renderSaveError = async (req, res, error) => {
    const { status, message } = describeError(
        error,
        'No fue posible guardar el tipo de comercio.',
    );

    return renderCommerceTypeFormError(
        req,
        res.status(status),
        status === 409 ? DUPLICATE_NAME : message,
    );
};

const showCommerceTypes = async (req, res) => {
    try {
        const query = commerceTypeQuery(req.query);
        const result = await service.listCommerceTypes(
            commerceTypeApiParams(query),
        );
        const counts = await service.countCommercesByType(
            result.data.map((type) => type.id),
        );

        return res.render(
            'admin/commerce-types',
            toCommerceTypeListView({
                result,
                counts,
                query,
                flash: flashFromQuery(req.query),
            }),
        );
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible cargar los tipos de comercio.',
        );
    }
};

const showCreateCommerceType = (req, res) =>
    renderForm(res, { type: { name: '', description: '' } });

const createCommerceType = async (req, res) => {
    try {
        await service.createCommerceType(req.body, req.file);

        return res.redirect(
            withMessage(`El tipo de comercio ${req.body.name} fue creado.`),
        );
    } catch (error) {
        return renderSaveError(req, res, error);
    }
};

const showEditCommerceType = async (req, res) => {
    try {
        return renderForm(res, {
            type: await service.getCommerceType(req.params.id),
        });
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible cargar el tipo de comercio.',
        );
    }
};

const updateCommerceType = async (req, res) => {
    try {
        await service.updateCommerceType(req.params.id, req.body, req.file);

        return res.redirect(
            withMessage(`El tipo de comercio ${req.body.name} fue actualizado.`),
        );
    } catch (error) {
        return renderSaveError(req, res, error);
    }
};

const confirmDeleteCommerceType = async (req, res) => {
    try {
        const type = await service.getCommerceType(req.params.id);
        const counts = await service.countCommercesByType([type.id]);

        return renderConfirmDelete(res, {
            title: 'Eliminar tipo de comercio',
            message:
                '¿Está seguro que desea eliminar este tipo de comercio y todos los comercios asociados a este tipo?',
            detail: `${type.name}: ${counts.get(type.id) || 0} comercio(s) y sus productos, categorías, pedidos y favoritos.`,
            actionUrl: `/admin/commerce-types/${type.id}/delete`,
            cancelUrl: '/admin/commerce-types',
        });
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible cargar el tipo de comercio.',
        );
    }
};

const deleteCommerceType = async (req, res) => {
    try {
        const type = await service.getCommerceType(req.params.id);
        await service.deleteCommerceType(req.params.id);

        return res.redirect(
            withMessage(
                `El tipo de comercio ${type.name} y sus comercios relacionados fueron eliminados.`,
            ),
        );
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible eliminar el tipo de comercio.',
        );
    }
};

module.exports = {
    confirmDeleteCommerceType,
    createCommerceType,
    deleteCommerceType,
    renderCommerceTypeFormError,
    showCommerceTypes,
    showCreateCommerceType,
    showEditCommerceType,
    updateCommerceType,
};
