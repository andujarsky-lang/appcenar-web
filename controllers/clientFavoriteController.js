const mongoose = require('mongoose');

const Favorite = require('../models/Favorite');
const Commerce = require('../models/Commerce');
const User = require('../models/User');
const Role = require('../models/Role');

const { USER_ROLES } = require('../constants/domain');

const getSafeReturnPath = (req, fallback) => {
    const returnTo = req.body.returnTo;

    if (
        typeof returnTo === 'string' &&
        returnTo.startsWith('/client/') &&
        !returnTo.startsWith('//')
    ) {
        return returnTo;
    }

    return fallback;
};

// Obtener el identificador del cliente de la sesión.
const getClientId = (req) => {
    const clientId = req.session.user?._id || req.session.user?.id;

    if (!clientId || !mongoose.Types.ObjectId.isValid(clientId)) {
        return null;
    }

    return clientId;
};

// Comprobar que el comercio exista y pertenezca
// a un propietario activo con rol Commerce.
const findAvailableCommerce = async (commerceId) => {
    if (!mongoose.Types.ObjectId.isValid(commerceId)) {
        return null;
    }

    const commerce = await Commerce.findById(commerceId).lean();

    if (!commerce) {
        return null;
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

    return activeOwner ? commerce : null;
};

// Agregar comercio a favoritos.
const addFavorite = async (req, res) => {
    try {
        const clientId = getClientId(req);

        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        const commerce = await findAvailableCommerce(
            req.params.commerceId
        );

        if (!commerce) {
            return res.status(404).render('error', {
                title: 'Comercio no disponible',
                message: 'El comercio seleccionado no está disponible.',
            });
        }

        await Favorite.updateOne(
            {
                client: clientId,
                commerce: commerce._id,
            },
            {
                $setOnInsert: {
                    client: clientId,
                    commerce: commerce._id,
                },
            },
            {
                upsert: true,
            }
        );

        return res.redirect(
    getSafeReturnPath(
        req,
        `/client/commerce-types/${commerce.commerceType}`
    )
);

    } catch (error) {
        console.error('Error al agregar favorito:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible agregar el comercio a favoritos.',
        });
    }
};

// Eliminar comercio de favoritos.
const removeFavorite = async (req, res) => {
    try {
        const clientId = getClientId(req);

        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        const { commerceId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(commerceId)) {
            return res.status(400).render('error', {
                title: 'Solicitud inválida',
                message: 'El identificador del comercio no es válido.',
            });
        }

        await Favorite.findOneAndDelete({
            client: clientId,
            commerce: commerceId,
        });

        return res.redirect(
            getSafeReturnPath(req, '/client/favorites')
        );

    } catch (error) {
        console.error('Error al eliminar favorito:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible eliminar el favorito.',
        });
    }
};

// Mostrar los favoritos del cliente.
const showFavorites = async (req, res) => {
    try {
        const clientId = getClientId(req);

        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        const commerceRole = await Role.findOne({
            name: USER_ROLES.COMMERCE,
        }).select('_id').lean();

        if (!commerceRole) {
            throw new Error('No se encontró el rol Commerce.');
        }

        const activeCommerceUsers = await User.find({
            role: commerceRole._id,
            isActive: true,
        }).distinct('_id');

        const favorites = await Favorite.find({
            client: clientId,
        })
            .populate({
                path: 'commerce',
                match: {
                    user: { $in: activeCommerceUsers },
                },
                populate: {
                    path: 'commerceType',
                    select: 'name',
                },
            })
            .sort({ createdAt: -1 })
            .lean();

        const favoriteCommerces = favorites
            .filter(favorite => favorite.commerce)
            .map(favorite => ({
                ...favorite.commerce,
                isFavorite: true,
            }));

        return res.render('client/favorites', {
            title: 'Mis favoritos | AppCenar',
            user: req.session.user,
            commerces: favoriteCommerces,
        });

    } catch (error) {
        console.error('Error al consultar favoritos:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar tus favoritos.',
        });
    }
};

module.exports = {
    addFavorite,
    removeFavorite,
    showFavorites,
};