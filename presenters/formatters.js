const currencyFormatter = new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
});

const formatCurrency = (amount) => currencyFormatter.format(amount || 0);

// Fecha y hora, por ejemplo: "7 dic 2026, 2:30 p. m.".
const formatDateTime = (date) =>
    date
        ? new Intl.DateTimeFormat('es-DO', {
              dateStyle: 'medium',
              timeStyle: 'short',
          }).format(new Date(date))
        : 'Fecha no disponible';

const formatDate = (date) =>
    date
        ? new Intl.DateTimeFormat('es-DO', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
          }).format(new Date(date))
        : 'Fecha no disponible';

// Etiqueta y clase Bootstrap del estado activo/inactivo.
const activeStatus = (isActive) => ({
    statusLabel: isActive ? 'Activo' : 'Inactivo',
    statusClass: isActive ? 'success' : 'secondary',
    nextStatus: isActive ? 'false' : 'true',
    actionLabel: isActive ? 'Inactivar' : 'Activar',
    actionClass: isActive ? 'outline-danger' : 'success',
});

module.exports = {
    activeStatus,
    formatCurrency,
    formatDate,
    formatDateTime,
};
