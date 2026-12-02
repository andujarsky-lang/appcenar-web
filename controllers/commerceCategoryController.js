const {
    getCategories,
    getCategoryById,
    createCategory: saveCategory,
    updateCategory: saveCategoryChanges,
    deleteCategory: removeCategory,
} = require('../services/categoryService');

// Mostrar las categorías del comercio.
const showCategories = async (req, res) => {
    try {
        const response = await getCategories();

        return res.render('commerce/categories', {
            title: 'Categorías del comercio',
            categories: response.data || [],
        });
    } catch (error) {
        console.error('Error al cargar categorías:', error);

        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message:
                error.data?.message ||
                'No fue posible cargar las categorías.',
        });
    }
};

// Mostrar el formulario para crear una categoría.
const showCreateCategory = (req, res) => {
    return res.render('commerce/category-form', {
        title: 'Crear categoría',
        category: {},
        formAction: '/commerce/categories',
        submitText: 'Crear categoría',
    });
};

// Crear una categoría.
const createCategory = async (req, res) => {
    try {
        const categoryData = {
            name: req.body.name,
            description: req.body.description,
        };

        await saveCategory(categoryData);

        req.session.flashSuccess =
            'Categoría creada correctamente.';

        return res.redirect('/commerce/categories');
    } catch (error) {
        console.error('Error al crear categoría:', error);

        req.session.flashError =
            error.data?.message ||
            'No fue posible crear la categoría.';

        return res.redirect('/commerce/categories/new');
    }
};

// Mostrar el formulario para editar una categoría.
const showEditCategory = async (req, res) => {
    try {
        const response = await getCategoryById(req.params.id);

        return res.render('commerce/category-form', {
            title: 'Editar categoría',
            category: response.data,
            formAction: `/commerce/categories/${req.params.id}`,
            submitText: 'Guardar cambios',
        });
    } catch (error) {
        console.error('Error al consultar categoría:', error);

        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message:
                error.data?.message ||
                'No fue posible cargar la categoría.',
        });
    }
};

// Actualizar una categoría.
const updateCategory = async (req, res) => {
    try {
        const categoryData = {
            name: req.body.name,
            description: req.body.description,
        };

        await saveCategoryChanges(req.params.id, categoryData);

        req.session.flashSuccess =
            'Categoría actualizada correctamente.';

        return res.redirect('/commerce/categories');
    } catch (error) {
        console.error('Error al actualizar categoría:', error);

        req.session.flashError =
            error.data?.message ||
            'No fue posible actualizar la categoría.';

        return res.redirect(
            `/commerce/categories/${req.params.id}/edit`
        );
    }
};

// Eliminar una categoría.
const deleteCategory = async (req, res) => {
    try {
        await removeCategory(req.params.id);

        req.session.flashSuccess =
            'Categoría eliminada correctamente.';
    } catch (error) {
        console.error('Error al eliminar categoría:', error);

        req.session.flashError =
            error.data?.message ||
            'No fue posible eliminar la categoría.';
    }

    return res.redirect('/commerce/categories');
};

module.exports = {
    showCategories,
    showCreateCategory,
    createCategory,
    showEditCategory,
    updateCategory,
    deleteCategory,
};