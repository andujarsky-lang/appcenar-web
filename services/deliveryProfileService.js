const { get, patch } = require('./apiService');

const getDeliveryProfile = async () => {
    const response = await get('/account/me');
    return response.data.user;
};

const updateDeliveryProfile = async (formData) => {
    const response = await patch('/account/me', formData);
    return response.data.user;
};

module.exports = {
    getDeliveryProfile,
    updateDeliveryProfile,
};