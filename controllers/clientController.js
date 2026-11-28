const { CommerceType } = require('../models');

const showClientHome = async (req, res) => {
    try {
        const commerceTypes = await CommerceType.find({
            isActive: true,
        })
            .sort({ name: 1 })
            .lean();

        return res.render('client/home', {
            title: 'Inicio | AppCenar',
            user: req.session.user,
            commerceTypes,
        });
    } catch (error) {
        console.error('Error al cargar el Home del cliente:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar los tipos de comercio.',
        });
    }
};

module.exports = {
    showClientHome,
};