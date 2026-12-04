const config = require('../config/environment');

// Origen público del API, sin la ruta /api.
const apiOrigin = new URL(config.apiBaseUrl).origin;

// Construir la URL pública de una imagen.
// Las URLs absolutas (por ejemplo, las imágenes demo) se respetan tal cual.
const buildImageUrl = (image) => {
    if (!image) {
        return null;
    }

    if (/^https?:\/\//i.test(image)) {
        return image;
    }

    return `${apiOrigin}${image.startsWith('/') ? '' : '/'}${image}`;
};

module.exports = {
    apiOrigin,
    buildImageUrl,
};
