const profileService = require('../services/accountProfileService');
const { buildImageUrl } = require('../utils/imageUrl');
const { flashError, renderError } = require('../utils/errorView');
const { takeFormDraft } = require('../utils/sessionUser');

const showCommerceProfile = async (req, res) => {
    try {
        const profile = await profileService.getAccountProfile();
        const draft = takeFormDraft(req);

        return res.render('commerce/profile', {
            title: 'Perfil del comercio',
            profile: {
                ...profile,
                user: { ...profile.user, ...(draft.email ? { email: draft.email } : {}) },
            },
            logoUrl: buildImageUrl(profile.commerce.logo),
        });
    } catch (error) {
        return renderError(
            res,
            error,
            'No fue posible cargar el perfil del comercio.',
        );
    }
};

const updateCommerceProfile = async (req, res) => {
    try {
        await profileService.updateCommerceProfile(req.body, req.file);
        req.session.flashSuccess = 'Perfil del comercio actualizado.';
    } catch (error) {
        flashError(req, error, 'No fue posible actualizar el perfil.');
    }

    return res.redirect('/commerce/profile');
};

module.exports = {
    showCommerceProfile,
    updateCommerceProfile,
};
