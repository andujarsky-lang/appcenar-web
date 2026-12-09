const categoryService = require('../services/categoryService');
const { renderConfirmDelete } = require('../utils/confirmDelete');
const { flashError, renderError } = require('../utils/errorView');

const renderCategoryForm = (res, { category, formAction, error, status = 200 }) =>
    res.status(status).render('commerce/category-form', {
        title: category.id ? 'Editar categoría' : 'Crear categoría',
        category,
        formAction,
        submitText: category.id ? 'Guardar cambios' : 'Crear categoría',
        error,
    });

// Vuelve a mostrar el formulario cuando falla la validación.
const renderCategoryFormError = (req, res, message) =>
    renderCategoryForm(res, {
        category: { ...req.body, id: req.params.id },
        formAction: req.params.id
            ? `/commerce/categories/${req.params.id}`
            : '/commerce/categories',
        error: message,
        status: 400,
    });

const showCategories = async (req, res) => {
    try {
        const response = await categoryService.getCategories();

        return res.render('commerce/categories', {
            title: 'Categorías del comercio',
            categories: response.data || [],
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar las categorías.');
    }
};

const showCreateCategory = (req, res) =>
    renderCategoryForm(res, {
        category: {},
        formAction: '/commerce/categories',
    });

const createCategory = async (req, res) => {
    try {
        await categoryService.createCategory(req.body);
        req.session.flashSuccess = 'Categoría creada correctamente.';

        return res.redirect('/commerce/categories');
    } catch (error) {
        flashError(req, error, 'No fue posible crear la categoría.');

        return res.redirect('/commerce/categories/new');
    }
};

const showEditCategory = async (req, res) => {
    try {
        const { data: category } = await categoryService.getCategoryById(
            req.params.id,
        );

        return renderCategoryForm(res, {
            category,
            formAction: `/commerce/categories/${req.params.id}`,
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar la categoría.');
    }
};

const updateCategory = async (req, res) => {
    try {
        await categoryService.updateCategory(req.params.id, req.body);
        req.session.flashSuccess = 'Categoría actualizada correctamente.';

        return res.redirect('/commerce/categories');
    } catch (error) {
        flashError(req, error, 'No fue posible actualizar la categoría.');

        return res.redirect(`/commerce/categories/${req.params.id}/edit`);
    }
};

const confirmDeleteCategory = async (req, res) => {
    try {
        const { data: category } = await categoryService.getCategoryById(
            req.params.id,
        );

        return renderConfirmDelete(res, {
            title: 'Eliminar categoría',
            message: '¿Está seguro que desea eliminar esta categoría?',
            detail: category.name,
            actionUrl: `/commerce/categories/${req.params.id}/delete`,
            cancelUrl: '/commerce/categories',
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar la categoría.');
    }
};

const deleteCategory = async (req, res) => {
    try {
        await categoryService.deleteCategory(req.params.id);
        req.session.flashSuccess = 'Categoría eliminada correctamente.';
    } catch (error) {
        flashError(req, error, 'No fue posible eliminar la categoría.');
    }

    return res.redirect('/commerce/categories');
};

module.exports = {
    confirmDeleteCategory,
    createCategory,
    deleteCategory,
    renderCategoryFormError,
    showCategories,
    showCreateCategory,
    showEditCategory,
    updateCategory,
};
