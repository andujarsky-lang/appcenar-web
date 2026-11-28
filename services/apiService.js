const config = require('../config/environment');

const request = async (endpoint, options = {}) => {
    const url = `${config.apiBaseUrl}${endpoint}`;

    const headers = {
        ...options.headers,
    };

    const isFormData = options.body instanceof FormData;

    if (options.body && !isFormData) {
        headers['Content-Type'] = 'application/json';
    }

    try {
        const response = await fetch(url, {
            ...options,
            headers,
        });

        const contentType = response.headers.get('content-type');

        const data = contentType?.includes('application/json')
            ? await response.json()
            : await response.text();

        if (!response.ok) {
            const error = new Error(
                data?.message || 'Error al comunicarse con el servidor.'
            );

            error.status = response.status;
            error.data = data;

            throw error;
        }

        return data;
    } catch (error) {
        if (error.status) {
            throw error;
        }

        console.error('Error de conexión con el API:', error.message);

        throw new Error('No fue posible conectar con el servidor.');
    }
};

const get = (endpoint, options = {}) =>
    request(endpoint, {
        ...options,
        method: 'GET',
    });

const post = (endpoint, body, options = {}) =>
    request(endpoint, {
        ...options,
        method: 'POST',
        body: body instanceof FormData
            ? body
            : JSON.stringify(body),
    });

module.exports = {
    get,
    post,
};