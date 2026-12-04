const { get, patch } = require('./apiService');

const getAccountProfile = async () => {
    const response = await get('/account/me');
    return response.data;
};

const updateAccountProfile = async (formData) => {
    const response = await patch('/account/me', formData);
    return response.data;
};

module.exports = {
    getAccountProfile,
    updateAccountProfile,
};