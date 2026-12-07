const config = require('../config/environment');
const { getAuthToken } = require('./requestContext');
const { buildApiErrorMessage } = require('../utils/apiErrorMessage');

const request = async (endpoint, options = {}) => {
    const url = `${config.apiBaseUrl}${endpoint}`;

    const headers = {
        ...options.headers,
    };

    const isFormData = options.body instanceof FormData;

    if (options.body && !isFormData) {
        headers['Content-Type'] = 'application/json';
    }

    const token = getAuthToken();

    if (token) {
        headers.Authorization = `Bearer ${token}`;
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
            if (data && typeof data === 'object') {
                // Conservar el mensaje original y exponer uno en español.
                data.originalMessage = data.message;
                data.message = buildApiErrorMessage(data);
            }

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

const put = (endpoint, body, options = {}) =>
    request(endpoint, {
        ...options,
        method: 'PUT',
        body: body instanceof FormData
            ? body
            : JSON.stringify(body),
    });

const patch = (endpoint, body, options = {}) =>
    request(endpoint, {
        ...options,
        method: 'PATCH',
        body: body instanceof FormData
            ? body
            : JSON.stringify(body),
    });

const del = (endpoint, options = {}) =>
    request(endpoint, {
        ...options,
        method: 'DELETE',
    });

module.exports = {
    get,
    post,
    put,
    patch,
    del,
};