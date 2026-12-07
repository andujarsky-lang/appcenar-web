// Traduce los errores de validación del API (en inglés) a mensajes en
// español para mostrarlos en las vistas.
const FIELD_LABELS = {
    name: 'Nombre',
    description: 'Descripción',
    firstName: 'Nombre',
    lastName: 'Apellido',
    userName: 'Nombre de usuario',
    email: 'Correo',
    phone: 'Teléfono',
    password: 'Contraseña',
    confirmPassword: 'Confirmar contraseña',
    openingTime: 'Hora de apertura',
    closingTime: 'Hora de cierre',
    commerceTypeId: 'Tipo de comercio',
    categoryId: 'Categoría',
    price: 'Precio',
    image: 'Imagen',
    logo: 'Logo',
    profileImage: 'Foto de perfil',
    icon: 'Icono',
    label: 'Nombre',
    street: 'Calle',
    sector: 'Sector',
    city: 'Ciudad',
    reference: 'Referencia',
    value: 'Valor',
};

const KNOWN_MESSAGES = {
    'Passwords do not match.': 'Las contraseñas no coinciden.',
    'Email is already registered.': 'El correo ya está registrado.',
    'User name is already in use.': 'El nombre de usuario ya está en uso.',
    'Invalid credentials.': 'Las credenciales son incorrectas.',
    'The account is inactive.': 'La cuenta está inactiva.',
    'Password must contain at least 8 characters, including uppercase, lowercase, number, and symbol.':
        'La contraseña debe tener al menos 8 caracteres e incluir mayúsculas, minúsculas, números y símbolos.',
    'The activation link is invalid or expired.':
        'El enlace de activación no es válido o ya expiró.',
    'The activation token was not found.':
        'El enlace de activación no es válido o ya fue utilizado.',
    'The reset link is invalid or expired.':
        'El enlace de recuperación no es válido o ya expiró.',
    'No active delivery is currently available.':
        'No hay repartidores disponibles en este momento. Inténtalo más tarde.',
    'Category cannot be deleted while it contains products.':
        'No puedes eliminar una categoría que tiene productos.',
    'Only JPG, PNG, and WEBP images are allowed.':
        'Solo se permiten imágenes JPG, PNG o WEBP.',
};

const translateFieldError = ({ field, message = '' }) => {
    if (KNOWN_MESSAGES[message]) {
        return KNOWN_MESSAGES[message];
    }

    const label = FIELD_LABELS[field] || field;

    if (/(is required|cannot be empty)\.?$/i.test(message)) {
        return `El campo ${label} es requerido.`;
    }

    if (/HH:mm/.test(message)) {
        return `El campo ${label} debe tener el formato HH:mm.`;
    }

    if (/invalid/i.test(message)) {
        return `El campo ${label} no es válido.`;
    }

    return `${label}: ${message}`;
};

// Devuelve un único mensaje en español a partir de la respuesta del API.
const buildApiErrorMessage = (data) => {
    if (Array.isArray(data?.errors) && data.errors.length > 0) {
        const messages = [...new Set(data.errors.map(translateFieldError))];

        return messages.join(' ');
    }

    return KNOWN_MESSAGES[data?.message] || data?.message;
};

module.exports = {
    buildApiErrorMessage,
};
