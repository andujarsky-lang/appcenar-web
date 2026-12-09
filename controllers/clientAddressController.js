const addressService = require('../services/clientAddressService');
const { renderConfirmDelete } = require('../utils/confirmDelete');
const { renderError } = require('../utils/errorView');
const { sessionUserId } = require('../utils/sessionUser');

const renderAddressForm = (res, { address, error, status = 200 }) =>
    res.status(status).render('client/address-form', {
        title: address?._id
            ? 'Editar dirección'
            : 'Agregar dirección',
        address,
        error,
    });

// Vuelve a mostrar el formulario cuando falla la validación.
const renderAddressFormError = (req, res, message) =>
    renderAddressForm(res, {
        address: { ...req.body, _id: req.params.addressId },
        error: message,
        status: 400,
    });

const showAddresses = async (req, res) => {
    try {
        const addresses = await addressService.listAddresses(sessionUserId(req));

        return res.render('client/addresses', {
            title: 'Mis direcciones',
            user: req.session.user,
            addresses,
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar tus direcciones.');
    }
};

const showCreateAddress = (req, res) => renderAddressForm(res, {});

const createAddress = async (req, res) => {
    try {
        await addressService.createAddress(sessionUserId(req), req.body);
        req.session.flashSuccess = 'Dirección agregada correctamente.';

        return res.redirect('/client/addresses');
    } catch (error) {
        return renderError(res, error, 'No fue posible registrar la dirección.');
    }
};

const showEditAddress = async (req, res) => {
    try {
        const address = await addressService.getAddress(
            sessionUserId(req),
            req.params.addressId,
        );

        return renderAddressForm(res, { address });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar la dirección.');
    }
};

const updateAddress = async (req, res) => {
    try {
        await addressService.updateAddress(
            sessionUserId(req),
            req.params.addressId,
            req.body,
        );
        req.session.flashSuccess = 'Dirección actualizada correctamente.';

        return res.redirect('/client/addresses');
    } catch (error) {
        return renderError(res, error, 'No fue posible actualizar la dirección.');
    }
};

const confirmDeleteAddress = async (req, res) => {
    try {
        const address = await addressService.getAddress(
            sessionUserId(req),
            req.params.addressId,
        );

        return renderConfirmDelete(res, {
            title: 'Eliminar dirección',
            message: '¿Está seguro que desea eliminar esta dirección?',
            detail: `${address.label}: ${address.street}, ${address.sector}, ${address.city}`,
            actionUrl: `/client/addresses/${address._id}/delete`,
            cancelUrl: '/client/addresses',
        });
    } catch (error) {
        return renderError(res, error, 'No fue posible cargar la dirección.');
    }
};

const deleteAddress = async (req, res) => {
    try {
        await addressService.deleteAddress(
            sessionUserId(req),
            req.params.addressId,
        );
        req.session.flashSuccess = 'Dirección eliminada correctamente.';

        return res.redirect('/client/addresses');
    } catch (error) {
        return renderError(res, error, 'No fue posible eliminar la dirección.');
    }
};

module.exports = {
    confirmDeleteAddress,
    createAddress,
    deleteAddress,
    renderAddressFormError,
    showAddresses,
    showCreateAddress,
    showEditAddress,
    updateAddress,
};
