const multer = require('multer');

const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
    ];

    if (!allowedTypes.includes(file.mimetype)) {
        return callback(new Error('Formato de imagen no permitido.'));
    }

    callback(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024,
        files: 1,
    },
});

// Recepción de imágenes durante el registro.
const uploadRegistrationImage = (req, res, next) => {
    const uploadFields = upload.fields([
        { name: 'profileImage', maxCount: 1 },
        { name: 'logo', maxCount: 1 },
    ]);

    uploadFields(req, res, (error) => {
        if (error) {
            console.error('Error al recibir imagen:', error.message);

            return res.status(400).render('auth/register', {
                title: 'Crear cuenta',
                error: error.message,
            });
        }

        next();
    });
};

// Recepción de la foto de perfil del cliente.
const uploadProfileImage = (req, res, next) => {
    const uploadSingle = upload.single('profileImage');

    uploadSingle(req, res, (error) => {
        if (error) {
            console.error('Error al recibir foto de perfil:', error.message);
            req.uploadError = error;
        }

        next();
    });
};

// Recepción del logo del comercio.
const uploadCommerceLogo = (req, res, next) => {
    upload.single('logo')(req, res, (error) => {
        if (error) {
            console.error('Error al recibir logo:', error.message);

            return res.status(400).render('error', {
                title: 'Error',
                message: error.message,
            });
        }

        next();
    });
};

// Recepción del icono de un tipo de comercio.
const uploadCommerceTypeIcon = (req, res, next) => {
    upload.single('icon')(req, res, (error) => {
        if (error) {
            console.error('Error al recibir icono:', error.message);
            req.uploadError = error;
        }

        next();
    });
};

// Recepción de la imagen de un producto.
const uploadProductImage = (req, res, next) => {
    upload.single('image')(req, res, (error) => {
        if (error) {
            console.error('Error al recibir imagen del producto:', error.message);
            req.uploadError = error;
        }

        next();
    });
};

module.exports = {
    uploadRegistrationImage,
    uploadProfileImage,
    uploadCommerceLogo,
    uploadCommerceTypeIcon,
    uploadProductImage,
};
