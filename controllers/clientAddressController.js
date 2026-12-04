const mongoose = require('mongoose');
const Address = require('../models/Address');

// Obtener el identificador del cliente autenticado.
const getClientId = (req) => {
    const clientId = req.session.user?._id || req.session.user?.id;

    if (!clientId || !mongoose.Types.ObjectId.isValid(clientId)) {
        return null;
    }

    return clientId;
};

// Mostrar las direcciones del cliente.
const showAddresses = async (req, res) => {
    try {
        const clientId = getClientId(req);

        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        const addresses = await Address.find({
            client: clientId,
        })
            .sort({ createdAt: -1 })
            .lean();

        return res.render('client/addresses', {
            title: 'Mis direcciones | AppCenar',
            user: req.session.user,
            addresses,
        });

    } catch (error) {
        console.error('Error al consultar las direcciones:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar tus direcciones.',
        });
    }
};

// Mostrar el formulario para registrar una dirección.
const showCreateAddress = (req, res) => {
    return res.render('client/address-form', {
        title: 'Agregar dirección | AppCenar',
        user: req.session.user,
    });
};

// Registrar una dirección.
const createAddress = async (req, res) => {
    try {
        const clientId = getClientId(req);

        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        const { label, street, sector, city, reference } = req.body;

        const addressData = {
            label,
            street,
            sector,
            city,
            reference,
        };

        for (const [field, value] of Object.entries(addressData)) {
            if (typeof value !== 'string' || !value.trim()) {
                return res.status(400).render('error', {
                    title: 'Datos inválidos',
                    message: 'Todos los campos de la dirección son obligatorios.',
                });
            }

            addressData[field] = value.trim();
        }

        await Address.create({
            ...addressData,
            client: clientId,
        });

        return res.redirect('/client/addresses');

    } catch (error) {
        console.error('Error al registrar la dirección:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible registrar la dirección.',
        });
    }
};

// Mostrar el formulario para editar una dirección.
const showEditAddress = async (req, res) => {
    try {
        const clientId = getClientId(req);
        const { addressId } = req.params;

        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        if (!mongoose.Types.ObjectId.isValid(addressId)) {
            return res.status(400).render('error', {
                title: 'Solicitud inválida',
                message: 'El identificador de la dirección no es válido.',
            });
        }

        const address = await Address.findOne({
            _id: addressId,
            client: clientId,
        }).lean();

        if (!address) {
            return res.status(404).render('error', {
                title: 'Dirección no encontrada',
                message: 'No se encontró la dirección solicitada.',
            });
        }

        return res.render('client/address-form', {
            title: 'Editar dirección | AppCenar',
            user: req.session.user,
            address,
        });

    } catch (error) {
        console.error('Error al cargar la dirección:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible cargar la dirección.',
        });
    }
};

// Actualizar una dirección.
const updateAddress = async (req, res) => {
    try {
        const clientId = getClientId(req);
        const { addressId } = req.params;

        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        if (!mongoose.Types.ObjectId.isValid(addressId)) {
            return res.status(400).render('error', {
                title: 'Solicitud inválida',
                message: 'El identificador de la dirección no es válido.',
            });
        }

        const { label, street, sector, city, reference } = req.body;

        const addressData = {
            label,
            street,
            sector,
            city,
            reference,
        };

        for (const [field, value] of Object.entries(addressData)) {
            if (typeof value !== 'string' || !value.trim()) {
                return res.status(400).render('error', {
                    title: 'Datos inválidos',
                    message: 'Todos los campos de la dirección son obligatorios.',
                });
            }

            addressData[field] = value.trim();
        }

        const address = await Address.findOneAndUpdate(
            {
                _id: addressId,
                client: clientId,
            },
            {
                $set: addressData,
            },
            {
                returnDocument: 'after',
                runValidators: true,
            }
        );

        if (!address) {
            return res.status(404).render('error', {
                title: 'Dirección no encontrada',
                message: 'No se encontró la dirección solicitada.',
            });
        }

        return res.redirect('/client/addresses');

    } catch (error) {
        console.error('Error al actualizar la dirección:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible actualizar la dirección.',
        });
    }
};

// Eliminar una dirección del cliente.
const deleteAddress = async (req, res) => {
    try {
        const clientId = getClientId(req);
        const { addressId } = req.params;

        if (!clientId) {
            return res.status(401).render('error', {
                title: 'Sesión inválida',
                message: 'No fue posible identificar al cliente.',
            });
        }

        if (!mongoose.Types.ObjectId.isValid(addressId)) {
            return res.status(400).render('error', {
                title: 'Solicitud inválida',
                message: 'El identificador de la dirección no es válido.',
            });
        }

        const address = await Address.findOneAndDelete({
            _id: addressId,
            client: clientId,
        });

        if (!address) {
            return res.status(404).render('error', {
                title: 'Dirección no encontrada',
                message: 'No se encontró la dirección solicitada.',
            });
        }

        return res.redirect('/client/addresses');

    } catch (error) {
        console.error('Error al eliminar la dirección:', error);

        return res.status(500).render('error', {
            title: 'Error',
            message: 'No fue posible eliminar la dirección.',
        });
    }
};

module.exports = {
    showAddresses,
    showCreateAddress,
    createAddress,
    showEditAddress,
    updateAddress,
    deleteAddress,
};
