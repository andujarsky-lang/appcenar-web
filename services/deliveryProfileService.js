const { get, patch } = require('./apiService');

const getDeliveryProfile = async () => {
    const response = await get('/delivery/me');
    return response.data;
};

const updateDeliveryProfile = async (formData) => {
    const response = await patch('/delivery/me', formData);
    return response.data;
};

module.exports = {
    getDeliveryProfile,
    updateDeliveryProfile,
};