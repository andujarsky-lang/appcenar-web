const { USER_ROLES } = require('../constants/domain');
const {
    Category,
    Commerce,
    CommerceType,
    Favorite,
    Product,
    Role,
    User,
} = require('../models');
const AppError = require('../utils/AppError');
const { searchRegex } = require('../utils/adminPagination');

const notAvailable = () =>
    new AppError(404, 'Este comercio no está disponible actualmente.');

// Un comercio solo es visible mientras su usuario Commerce esté activo.
const activeCommerceOwnerIds = async () => {
    const role = await Role.findOne({ name: USER_ROLES.COMMERCE })
        .select('_id')
        .lean();

    if (!role) {
        throw new Error('No se encontró el rol Commerce.');
    }

    return User.find({ role: role._id, isActive: true }).distinct('_id');
};

/** Tipos de comercio activos para el home del cliente. */
const listActiveCommerceTypes = () =>
    CommerceType.find({ isActive: true }).sort({ name: 1 }).lean();

/** Comercio existente cuyo propietario sigue activo. */
const findAvailableCommerce = async (commerceId) => {
    const commerce = await Commerce.findById(commerceId).lean();

    if (!commerce) {
        throw notAvailable();
    }

    const ownerIds = await activeCommerceOwnerIds();
    const ownerIsActive = ownerIds.some(
        (id) => id.toString() === commerce.user.toString(),
    );

    if (!ownerIsActive) {
        throw notAvailable();
    }

    return commerce;
};

/**
 * Comercios activos de un tipo, con búsqueda por nombre, la cantidad
 * encontrada y si cada uno es favorito del cliente.
 */
const listCommercesByType = async (clientId, commerceTypeId, search) => {
    const commerceType = await CommerceType.findOne({
        _id: commerceTypeId,
        isActive: true,
    }).lean();

    if (!commerceType) {
        throw new AppError(404, 'El tipo de comercio no está disponible.');
    }

    const nameFilter = searchRegex(search);
    const filter = {
        commerceType: commerceType._id,
        user: { $in: await activeCommerceOwnerIds() },
        ...(nameFilter ? { name: nameFilter } : {}),
    };
    const commerces = await Commerce.find(filter).sort({ name: 1 }).lean();
    const favoriteIds = new Set(
        (
            await Favorite.find({
                client: clientId,
                commerce: { $in: commerces.map((commerce) => commerce._id) },
            }).distinct('commerce')
        ).map(String),
    );

    return {
        commerceType,
        totalCommerces: commerces.length,
        commerces: commerces.map((commerce) => ({
            ...commerce,
            isFavorite: favoriteIds.has(String(commerce._id)),
        })),
    };
};

/** Catálogo: productos activos agrupados por las categorías del comercio. */
const getCommerceCatalog = async (commerceId) => {
    const commerce = await findAvailableCommerce(commerceId);
    const categories = await Category.find({
        commerce: commerce._id,
        isActive: true,
    })
        .sort({ name: 1 })
        .lean();
    const products = await Product.find({
        commerce: commerce._id,
        category: { $in: categories.map((category) => category._id) },
        isActive: true,
    })
        .sort({ name: 1 })
        .lean();

    return {
        commerce,
        categories: categories.map((category) => ({
            ...category,
            products: products.filter(
                (product) => String(product.category) === String(category._id),
            ),
        })),
    };
};

/** Producto activo que pertenece al comercio indicado. */
const findActiveProduct = async (commerceId, productId) => {
    const product = await Product.findOne({
        _id: productId,
        commerce: commerceId,
        isActive: true,
    }).lean();

    if (!product) {
        throw new AppError(404, 'El producto no está disponible.');
    }

    return product;
};

module.exports = {
    findActiveProduct,
    findAvailableCommerce,
    getCommerceCatalog,
    listActiveCommerceTypes,
    listCommercesByType,
};
