const { Address } = require('../models');
const AppError = require('../utils/AppError');

const ADDRESS_FIELDS = ['label', 'street', 'sector', 'city', 'reference'];

const pickAddressFields = (data) =>
    Object.fromEntries(
        ADDRESS_FIELDS.map((field) => [field, String(data[field]).trim()]),
    );

const notFound = () =>
    new AppError(404, 'No se encontró la dirección solicitada.');

const listAddresses = (clientId) =>
    Address.find({ client: clientId }).sort({ createdAt: -1 }).lean();

// El cliente solo puede consultar y modificar sus propias direcciones.
const getAddress = async (clientId, addressId) => {
    const address = await Address.findOne({
        _id: addressId,
        client: clientId,
    }).lean();

    if (!address) {
        throw notFound();
    }

    return address;
};

const createAddress = (clientId, data) =>
    Address.create({ ...pickAddressFields(data), client: clientId });

const updateAddress = async (clientId, addressId, data) => {
    const address = await Address.findOneAndUpdate(
        { _id: addressId, client: clientId },
        { $set: pickAddressFields(data) },
        { returnDocument: 'after', runValidators: true },
    );

    if (!address) {
        throw notFound();
    }

    return address;
};

const deleteAddress = async (clientId, addressId) => {
    const address = await Address.findOneAndDelete({
        _id: addressId,
        client: clientId,
    });

    if (!address) {
        throw notFound();
    }
};

module.exports = {
    createAddress,
    deleteAddress,
    getAddress,
    listAddresses,
    updateAddress,
};
