const {
    getAccountProfile,
    updateAccountProfile,
} = require('../services/accountProfileService');

const showDeliveryProfile = async (req, res) => {
    try {
        const profile = await getAccountProfile();

        return res.render('delivery/profile', {
            title: 'Mi perfil',
            profile,
        });
    } catch (error) {
        console.error('Error al cargar perfil del delivery:', error);
        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar el perfil.',
        });
    }
};

const updateDeliveryProfile = async (req, res) => {
    try {
        const formData = new FormData();

        ['firstName', 'lastName', 'phone'].forEach(field => {
            formData.append(field, req.body[field] || '');
        });

        if (req.file) {
            formData.append(
                'profileImage',
                new Blob([req.file.buffer], { type: req.file.mimetype }),
                req.file.originalname
            );
        }

        await updateAccountProfile(formData);

        req.session.flashSuccess = 'Perfil actualizado correctamente.';
        return res.redirect('/delivery/profile');
    } catch (error) {
        console.error('Error al actualizar perfil del delivery:', error);
        req.session.flashError =
            error.data?.message || 'No fue posible actualizar el perfil.';
        return res.redirect('/delivery/profile');
    }
};

module.exports = {
    showDeliveryProfile,
    updateDeliveryProfile,
};