const { buildImageUrl } = require('../utils/imageUrl');

const EDITABLE_FIELDS = ['firstName', 'lastName', 'phone', 'email', 'openingTime', 'closingTime'];

/**
 * Perfil para el formulario: si el envío anterior falló, se muestran los
 * datos que el usuario había escrito.
 */
const toProfileView = (profile, draft = {}) => {
    const values = Object.fromEntries(
        EDITABLE_FIELDS.filter((field) => draft[field]).map((field) => [
            field,
            draft[field],
        ]),
    );

    return {
        ...profile,
        ...values,
        profileImage: buildImageUrl(profile.profileImage),
    };
};

module.exports = {
    toProfileView,
};
