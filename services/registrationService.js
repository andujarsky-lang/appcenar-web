const { post } = require('./apiService');

const buildRegistrationForm = (fields, file, fileFieldName) => {
    const formData = new FormData();

    Object.entries(fields).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            formData.append(key, String(value));
        }
    });

    if (file) {
        const image = new Blob([file.buffer], {
            type: file.mimetype,
        });

        formData.append(fileFieldName, image, file.originalname);
    }

    return formData;
};

const registerClient = (fields, file) => {
    const formData = buildRegistrationForm(
        fields,
        file,
        'profileImage'
    );

    return post('/auth/register-client', formData);
};

const registerDelivery = (fields, file) => {
    const formData = buildRegistrationForm(
        fields,
        file,
        'profileImage'
    );

    return post('/auth/register-delivery', formData);
};

const registerCommerce = (fields, file) => {
    const formData = buildRegistrationForm(
        fields,
        file,
        'logo'
    );

    return post('/auth/register-commerce', formData);
};

module.exports = {
    registerClient,
    registerDelivery,
    registerCommerce,
};