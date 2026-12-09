const { toFormData } = require('../utils/formData');
const { get, patch } = require('./apiService');

const COMMERCE_FIELDS = ['email', 'phone', 'openingTime', 'closingTime'];
const PERSON_FIELDS = ['firstName', 'lastName', 'phone'];

const pick = (data, fields) =>
    Object.fromEntries(fields.map((field) => [field, data[field] ?? '']));

// Perfil completo (usuario y, si aplica, comercio) del usuario autenticado.
const getAccountProfile = async () => (await get('/account/me')).data;

// Datos del usuario autenticado (cliente o delivery).
const getUserProfile = async () => (await getAccountProfile()).user;

/** Comercio: correo, teléfono, horario y logo opcional. */
const updateCommerceProfile = (data, logoFile) =>
    patch(
        '/account/me',
        toFormData(pick(data, COMMERCE_FIELDS), { logo: logoFile }),
    );

/** Delivery: nombre, apellido, teléfono y foto opcional. */
const updatePersonProfile = (data, imageFile) =>
    patch(
        '/account/me',
        toFormData(pick(data, PERSON_FIELDS), { profileImage: imageFile }),
    );

module.exports = {
    getAccountProfile,
    getUserProfile,
    updateCommerceProfile,
    updatePersonProfile,
};
