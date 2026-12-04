const mongoose = require('mongoose');

const Commerce = require('../models/Commerce');
const Category = require('../models/Category');
const Product = require('../models/Product');
const User = require('../models/User');
const Role = require('../models/Role');

const { USER_ROLES } = require('../constants/domain');
const config = require('../config/environment');

const apiOrigin = new URL(config.apiBaseUrl).origin;

const buildImageUrl = (image) => {
    if (!image) return null;

    if (/^https?:\/\//i.test(image)) {
        return image;
    }

    return `${apiOrigin}${image.startsWith('/') ? '' : '/'}${image}`;
};

const showProductsByCommerce = async (req, res) => {
    try {
        const { commerceId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(commerceId)) {
            return res.status(400).render('error', {
                title: 'Solicitud inválida',
                message: 'El identificador del comercio no es válido.',
            });
        }

        const commerce = await Commerce.findById(commerceId).lean();

        if (!commerce) {
            return res.status(404).render('error', {
                title: 'Comercio no encontrado',
                message: 'El comercio solicitado no existe.',
            });
        }

        const commerceRole = await Role.findOne({
            name: USER_ROLES.COMMERCE,
        }).select('_id').lean();

        if (!commerceRole) {
            throw new Error('No se encontró el rol Commerce.');
        }

        const activeOwner = await User.exists({
            _id: commerce.user,
            role: commerceRole._id,
            isActive: true,
        });

        if (!activeOwner) {
            return res.status(404).render('error', {
                title: 'Comercio no disponible',
                message: 'Este comercio no está disponible actualmente.',
            });
        }

        const categories = await Category.find({
            commerce: commerce._id,
            isActive: true,
        })
            .sort({ name: 1 })
            .lean();

        const categoryIds = categories.map(category => category._id);

        const products = categoryIds.length
            ? await Product.find({
                commerce: commerce._id,
                category: { $in: categoryIds },
                isActive: true,
            })
                .sort({ name: 1 })
                .lean()
            : [];

        const categoriesWithProducts = categories.map(category => ({
            ...category,
            products: products
                .filter(
                    product =>
                        product.category.toString() === category._id.toString()
                )
                .map(product => ({
                    ...product,
                    imageUrl: buildImageUrl(product.image),
                })),
        }));

        return res.render('client/products', {
            title: `${commerce.name} | AppCenar`,
            user: req.session.user,
            commerce,
            categories: categoriesWithProducts,
        });

    } catch (error) {
        console.error('Error al cargar el catálogo:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar los productos del comercio.',
        });
    }
};

module.exports = {
    showProductsByCommerce,
};
