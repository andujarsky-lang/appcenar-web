const { toProfileView } = require('../presenters/profilePresenter');
const profileService = require('../services/accountProfileService');
const { flashError, renderError } = require('../utils/errorView');
const { takeFormDraft } = require('../utils/sessionUser');

const showProfile = async (req, res) => {
    try {
        const profile = await profileService.getUserProfile();

        return res.render('client/profile', {
            title: 'Mi perfil',
            profile: toProfileView(profile, takeFormDraft(req)),
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar tu perfil.');
    }
};

const updateProfile = async (req, res) => {
    try {
        await profileService.updatePersonProfile(req.body, req.file);
        req.session.flashSuccess = 'Tu perfil se ha actualizado correctamente.';
    } catch (error) {
        req.session.formDraft = req.body;
        flashError(req, error, 'No fue posible actualizar tu perfil.');
    }

    return res.redirect('/client/profile');
};

module.exports = {
    showProfile,
    updateProfile,
};
