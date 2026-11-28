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

module.exports = {
    uploadRegistrationImage,
};