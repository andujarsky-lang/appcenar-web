const { toProfileView } = require('../presenters/profilePresenter');
const profileService = require('../services/accountProfileService');
const { flashError, renderError } = require('../utils/errorView');
const { takeFormDraft } = require('../utils/sessionUser');

const showDeliveryProfile = async (req, res) => {
    try {
        const profile = toProfileView(
            await profileService.getUserProfile(),
            takeFormDraft(req),
        );

        return res.render('delivery/profile', {
            title: 'Mi perfil',
            profile,
            profileImageUrl: profile.profileImage,
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar el perfil.');
    }
};

const updateDeliveryProfile = async (req, res) => {
    try {
        await profileService.updatePersonProfile(req.body, req.file);
        req.session.flashSuccess = 'Perfil actualizado correctamente.';
    } catch (error) {
        req.session.formDraft = req.body;
        flashError(req, error, 'No fue posible actualizar el perfil.');
    }

    return res.redirect('/delivery/profile');
};

module.exports = {
    showDeliveryProfile,
    updateDeliveryProfile,
};
