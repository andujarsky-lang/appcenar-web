const { USER_ROLES } = require('../constants/domain');
const { toFormData } = require('../utils/formData');
const { post } = require('./apiService');

const ACCOUNT_FIELDS = ['userName', 'email', 'phone', 'password', 'confirmPassword'];
const PERSON_FIELDS = ['firstName', 'lastName'];
const COMMERCE_FIELDS = [
    'name',
    'description',
    'commerceTypeId',
    'openingTime',
    'closingTime',
];

const ENDPOINTS = {
    [USER_ROLES.CLIENT]: '/auth/register-client',
    [USER_ROLES.DELIVERY]: '/auth/register-delivery',
    [USER_ROLES.COMMERCE]: '/auth/register-commerce',
};

const pick = (data, fields) =>
    Object.fromEntries(
        fields.map((field) => [
            field,
            typeof data[field] === 'string' && !field.toLowerCase().includes('password')
                ? data[field].trim()
                : data[field],
        ]),
    );

/**
 * Registra un cliente, delivery o comercio en el API. La cuenta se crea
 * inactiva y el API envía el correo de activación.
 */
const register = (roleName, data, files = {}) => {
    const isCommerce = roleName === USER_ROLES.COMMERCE;
    const fields = pick(data, [
        ...ACCOUNT_FIELDS,
        ...(isCommerce ? COMMERCE_FIELDS : PERSON_FIELDS),
    ]);
    const image = isCommerce
        ? { logo: files.logo?.[0] }
        : { profileImage: files.profileImage?.[0] };

    return post(ENDPOINTS[roleName], toFormData(fields, image));
};

module.exports = {
    register,
};
