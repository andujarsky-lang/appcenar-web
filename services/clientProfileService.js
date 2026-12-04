const { get, patch } = require('./apiService');

const buildProfileForm = (fields, file) => {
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

        formData.append('profileImage', image, file.originalname);
    }

    return formData;
};

const getProfile = async () => {
    const response = await get('/account/me');

    return response.data.user;
};

const updateProfile = (fields, file) => {
    const formData = buildProfileForm(fields, file);

    return patch('/account/me', formData);
};

module.exports = {
    getProfile,
    updateProfile,
};
