const config = require('../config/environment');

const {
    getAccountProfile,
    updateAccountProfile,
} = require('../services/accountProfileService');

const showCommerceProfile = async (req, res) => {
    try {
        const profile = await getAccountProfile();

        const apiOrigin = config.apiBaseUrl.replace(/\/api\/?$/, '');

        return res.render('commerce/profile', {
            title: 'Perfil del comercio',
            profile,
            logoUrl: profile.commerce.logo
                ? `${apiOrigin}${profile.commerce.logo}`
                : null,
        });
    } catch (error) {
        console.error('Error al cargar perfil del comercio:', error);
        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar el perfil del comercio.',
        });
    }
};

const updateCommerceProfile = async (req, res) => {
    try {
        const formData = new FormData();

        ['email', 'phone', 'openingTime', 'closingTime'].forEach(field => {
            formData.append(field, req.body[field] || '');
        });

        if (req.file) {
            formData.append(
                'logo',
                new Blob([req.file.buffer], { type: req.file.mimetype }),
                req.file.originalname
            );
        }

        await updateAccountProfile(formData);

        req.session.flashSuccess = 'Perfil del comercio actualizado.';
        return res.redirect('/commerce/profile');
    } catch (error) {
        console.error('Error al actualizar perfil del comercio:', error);
        req.session.flashError =
            error.data?.message || 'No fue posible actualizar el perfil.';
        return res.redirect('/commerce/profile');
    }
};

module.exports = {
    showCommerceProfile,
    updateCommerceProfile,
};