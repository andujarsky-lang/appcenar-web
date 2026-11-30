const config = require('../config/environment');

const {
    getProfile,
    updateProfile: saveProfile,
} = require('../services/clientProfileService');

const showProfile = async (req, res) => {
    try {
        const profile = await getProfile();
        const draft = req.session.profileDraft || {};

        delete req.session.profileDraft;

        const profileImage = profile.profileImage
            ? new URL(profile.profileImage, config.apiBaseUrl).href
            : null;

        return res.render('client/profile', {
            title: 'Mi perfil',
            profile: {
                ...profile,
                ...Object.fromEntries(
                    Object.entries(draft).filter(([, value]) => value !== '')
                ),
                profileImage,
            },
        });
    } catch (error) {
        console.error('Error al mostrar el perfil:', error);

        return res.status(error.status || 500).render('error', {
            title: 'Error',
            message: error.data?.message || error.message ||
                'No fue posible cargar tu perfil.',
        });
    }
};

const updateProfile = async (req, res) => {
    const fields = {
        firstName: req.body.firstName?.trim() || '',
        lastName: req.body.lastName?.trim() || '',
        phone: req.body.phone?.trim() || '',
    };

    if (req.uploadError) {
        req.session.profileDraft = fields;
        req.session.flashError = req.uploadError.message;

        return res.redirect('/client/profile');
    }

    if (!fields.firstName || !fields.lastName || !fields.phone) {
        req.session.profileDraft = fields;
        req.session.flashError =
            'Nombre, apellido y teléfono son obligatorios.';

        return res.redirect('/client/profile');
    }

    try {
        await saveProfile(fields, req.file);

        req.session.flashSuccess =
            'Tu perfil se ha actualizado correctamente.';

        return res.redirect('/client/profile');
    } catch (error) {
        console.error('Error al actualizar el perfil:', error);

        req.session.profileDraft = fields;
        req.session.flashError =
            error.data?.message || error.message ||
            'No fue posible actualizar tu perfil.';

        return res.redirect('/client/profile');
    }
};

module.exports = {
    showProfile,
    updateProfile,
};