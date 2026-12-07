const {
    toCategoryOptions,
    toProductView,
} = require('../presenters/commercePresenter');
const { getCategories } = require('../services/categoryService');
const productService = require('../services/productService');
const { renderConfirmDelete } = require('../utils/confirmDelete');
const { flashError, renderError } = require('../utils/errorView');
const { takeFormDraft } = require('../utils/sessionUser');

const renderProductForm = async (res, { product, formAction, isEditing }) => {
    const { data: categories = [] } = await getCategories();

    return res.render('commerce/product-form', {
        title: isEditing ? 'Editar producto' : 'Crear producto',
        product,
        categories: toCategoryOptions(
            categories,
            product.category?.id || product.categoryId,
        ),
        formAction,
        submitText: isEditing ? 'Guardar cambios' : 'Crear producto',
        isEditing,
    });
};

const showProducts = async (req, res) => {
    try {
        const response = await productService.getProducts();

        return res.render('commerce/products', {
            title: 'Mis productos',
            products: (response.data || []).map(toProductView),
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar los productos.');
    }
};

const showCreateProduct = async (req, res) => {
    try {
        return await renderProductForm(res, {
            product: takeFormDraft(req),
            formAction: '/commerce/products',
            isEditing: false,
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar las categorías.');
    }
};

const createProduct = async (req, res) => {
    try {
        await productService.createProduct(req.body, req.file);
        req.session.flashSuccess = 'Producto creado correctamente.';

        return res.redirect('/commerce/products');
    } catch (error) {
        req.session.formDraft = req.body;
        flashError(req, error, 'No fue posible crear el producto.');

        return res.redirect('/commerce/products/new');
    }
};

const showEditProduct = async (req, res) => {
    try {
        const { data: product } = await productService.getProductById(
            req.params.id,
        );

        return await renderProductForm(res, {
            product: { ...toProductView(product), ...takeFormDraft(req) },
            formAction: `/commerce/products/${req.params.id}`,
            isEditing: true,
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar el producto.');
    }
};

const updateProduct = async (req, res) => {
    try {
        await productService.updateProduct(req.params.id, req.body, req.file);
        req.session.flashSuccess = 'Producto actualizado correctamente.';

        return res.redirect('/commerce/products');
    } catch (error) {
        req.session.formDraft = req.body;
        flashError(req, error, 'No fue posible actualizar el producto.');

        return res.redirect(`/commerce/products/${req.params.id}/edit`);
    }
};

const confirmDeleteProduct = async (req, res) => {
    try {
        const { data: product } = await productService.getProductById(
            req.params.id,
        );

        return renderConfirmDelete(res, {
            title: 'Eliminar producto',
            message: '¿Está seguro que desea eliminar este producto?',
            detail: product.name,
            actionUrl: `/commerce/products/${req.params.id}/delete`,
            cancelUrl: '/commerce/products',
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar el producto.');
    }
};

const deleteProduct = async (req, res) => {
    try {
        await productService.deleteProduct(req.params.id);
        req.session.flashSuccess = 'Producto eliminado correctamente.';
    } catch (error) {
        flashError(req, error, 'No fue posible eliminar el producto.');
    }

    return res.redirect('/commerce/products');
};

module.exports = {
    confirmDeleteProduct,
    createProduct,
    deleteProduct,
    showCreateProduct,
    showEditProduct,
    showProducts,
    updateProduct,
};
