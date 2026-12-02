const config = require('../config/environment');

const {
    getProducts,
    getProductById,
    createProduct: saveProduct,
    updateProduct: saveProductChanges,
    deleteProduct: removeProduct,
} = require('../services/productService');

const { getCategories } = require('../services/categoryService');

// Obtener el origen del servidor API.
const apiOrigin = new URL(config.apiBaseUrl).origin;

// Construir la URL pública de una imagen.
const getProductImageUrl = (imagePath) => {
    if (!imagePath) {
        return null;
    }

    return `${apiOrigin}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
};

// Obtener las categorías activas del comercio.
const getActiveCategories = async () => {
    const response = await getCategories({
        page: 1,
        pageSize: 100,
        isActive: true,
        sortBy: 'name',
        sortDirection: 'asc',
    });

    return response.data || [];
};

// Construir los datos del producto y su imagen.
const buildProductFormData = (body, file) => {
    const formData = new FormData();

    formData.append('name', body.name || '');
    formData.append('description', body.description || '');
    formData.append('price', body.price ?? '');
    formData.append('categoryId', body.categoryId || '');

    if (file) {
        formData.append(
            'image',
            new Blob([file.buffer], { type: file.mimetype }),
            file.originalname
        );
    }

    return formData;
};

// Mostrar los productos del comercio.
const showProducts = async (req, res) => {
    try {
        const response = await getProducts({
            page: 1,
            pageSize: 100,
            sortBy: 'createdAt',
            sortDirection: 'desc',
        });

        const products = (response.data || []).map(product => ({
            ...product,
            imageUrl: getProductImageUrl(product.image),
        }));

        return res.render('commerce/products', {
            title: 'Mis productos',
            products,
        });
    } catch (error) {
        console.error('Error al cargar productos:', error);

        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message:
                error.data?.message ||
                'No fue posible cargar los productos.',
        });
    }
};

// Mostrar el formulario para crear un producto.
const showCreateProduct = async (req, res) => {
    try {
        const categories = await getActiveCategories();

        return res.render('commerce/product-form', {
            title: 'Crear producto',
            product: {},
            categories,
            formAction: '/commerce/products',
            submitText: 'Crear producto',
            isEditing: false,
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

// Crear un producto.
const createProduct = async (req, res) => {
    try {
        if (req.uploadError) {
            throw req.uploadError;
        }

        if (!req.file) {
            throw new Error('Debes seleccionar una imagen para el producto.');
        }

        const productData = buildProductFormData(req.body, req.file);

        await saveProduct(productData);

        req.session.flashSuccess =
            'Producto creado correctamente.';

        return res.redirect('/commerce/products');
    } catch (error) {
        console.error('Error al crear producto:', error);

        req.session.flashError =
            error.data?.message ||
            error.message ||
            'No fue posible crear el producto.';

        return res.redirect('/commerce/products/new');
    }
};

// Mostrar el formulario para editar un producto.
const showEditProduct = async (req, res) => {
    try {
        const [productResponse, categoriesResponse] = await Promise.all([
            getProductById(req.params.id),
            getCategories({
                page: 1,
                pageSize: 100,
                sortBy: 'name',
                sortDirection: 'asc',
            }),
        ]);

        const product = {
            ...productResponse.data,
            imageUrl: getProductImageUrl(productResponse.data.image),
        };

        const categories = (categoriesResponse.data || []).map(category => ({
            ...category,
            selected: category.id === product.category?.id,
        }));

        return res.render('commerce/product-form', {
            title: 'Editar producto',
            product,
            categories,
            formAction: `/commerce/products/${req.params.id}`,
            submitText: 'Guardar cambios',
            isEditing: true,
        });
    } catch (error) {
        console.error('Error al consultar producto:', error);

        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message:
                error.data?.message ||
                'No fue posible cargar el producto.',
        });
    }
};

// Actualizar un producto.
const updateProduct = async (req, res) => {
    try {
        if (req.uploadError) {
            throw req.uploadError;
        }

        const productData = buildProductFormData(req.body, req.file);

        await saveProductChanges(req.params.id, productData);

        req.session.flashSuccess =
            'Producto actualizado correctamente.';

        return res.redirect('/commerce/products');
    } catch (error) {
        console.error('Error al actualizar producto:', error);

        req.session.flashError =
            error.data?.message ||
            error.message ||
            'No fue posible actualizar el producto.';

        return res.redirect(
            `/commerce/products/${req.params.id}/edit`
        );
    }
};

// Eliminar un producto.
const deleteProduct = async (req, res) => {
    try {
        await removeProduct(req.params.id);

        req.session.flashSuccess =
            'Producto eliminado correctamente.';
    } catch (error) {
        console.error('Error al eliminar producto:', error);

        req.session.flashError =
            error.data?.message ||
            'No fue posible eliminar el producto.';
    }

    return res.redirect('/commerce/products');
};

module.exports = {
    showProducts,
    showCreateProduct,
    createProduct,
    showEditProduct,
    updateProduct,
    deleteProduct,
};