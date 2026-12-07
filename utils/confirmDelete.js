// Pantalla "¿Está seguro que desea eliminar...?" con Cancelar y Aceptar.
const renderConfirmDelete = (res, { title, message, detail, actionUrl, cancelUrl }) =>
    res.render('confirm-delete', {
        title,
        message,
        detail,
        actionUrl,
        cancelUrl,
    });

module.exports = {
    renderConfirmDelete,
};
