const mongoose = require('mongoose');

const CommerceType = require('../models/CommerceType');
const Commerce = require('../models/Commerce');
const User = require('../models/User');
const Role = require('../models/Role');
const Favorite = require('../models/Favorite');

const { USER_ROLES } = require('../constants/domain');

const showCommercesByType = async (req, res) => {
    try {
        const { commerceTypeId } = req.params;
        const search = (req.query.search || '').trim();

        // 1. Validar el identificador del tipo de comercio.
        if (!mongoose.Types.ObjectId.isValid(commerceTypeId)) {
            return res.status(400).render('error', {
                title: 'Solicitud inválida',
                message: 'El tipo de comercio seleccionado no es válido.',
            });
        }

        // 2. Buscar el tipo de comercio activo.
        const commerceType = await CommerceType.findOne({
            _id: commerceTypeId,
            isActive: true,
        }).lean();

        if (!commerceType) {
            return res.status(404).render('error', {
                title: 'No encontrado',
                message: 'El tipo de comercio no está disponible.',
            });
        }

        // 3. Obtener el rol Commerce.
        const commerceRole = await Role.findOne({
            name: USER_ROLES.COMMERCE,
        }).select('_id').lean();

        if (!commerceRole) {
            throw new Error('No se encontró el rol Commerce.');
        }

        // 4. Obtener los propietarios activos con rol Commerce.
        const activeCommerceUsers = await User.find({
            role: commerceRole._id,
            isActive: true,
        }).distinct('_id');

        // 5. Construir el filtro de comercios.
        const commerceFilter = {
            commerceType: commerceType._id,
            user: { $in: activeCommerceUsers },
        };

        // 6. Aplicar búsqueda por nombre, si existe.
        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            );

            commerceFilter.name = {
                $regex: escapedSearch,
                $options: 'i',
            };
        }

        // 7. Consultar comercios y cantidad de resultados.
        const [commerces, totalCommerces] = await Promise.all([
            Commerce.find(commerceFilter)
                .sort({ name: 1 })
                .lean(),

            Commerce.countDocuments(commerceFilter),
        ]);

        // 8. Validar el identificador del cliente en la sesión.
        const sessionUser = req.session.user;
        const clientId = sessionUser._id || sessionUser.id;

        if (!clientId || !mongoose.Types.ObjectId.isValid(clientId)) {
            throw new Error(
                'La sesión del cliente no contiene un identificador válido.'
            );
        }

        // 9. Consultar los comercios favoritos del cliente.
        const favorites = await Favorite.find({
            client: clientId,
            commerce: {
                $in: commerces.map(commerce => commerce._id),
            },
        }).distinct('commerce');

        const favoriteIds = new Set(
            favorites.map(id => id.toString())
        );

        // 10. Preparar los comercios para Handlebars.
        const commerceList = commerces.map(commerce => ({
            ...commerce,
            isFavorite: favoriteIds.has(
                commerce._id.toString()
            ),
        }));

        // 11. Renderizar la vista.
        return res.render('client/commerces', {
            title: `${commerceType.name} | AppCenar`,
            user: sessionUser,
            commerceType,
            commerces: commerceList,
            totalCommerces,
            search,
        });

    } catch (error) {
        console.error(
            'Error al cargar los comercios:',
            error
        );

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar los comercios.',
        });
    }
};

module.exports = {
    showCommercesByType,
};