const multer = require('multer');

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_MB = 2;

const upload = multer({
    // Las imágenes se reenvían al API, que es quien las guarda.
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024, files: 1 },
    fileFilter: (req, file, callback) => {
        if (!ALLOWED_TYPES.includes(file.mimetype)) {
            return callback(
                new Error('Solo se permiten imágenes JPG, PNG o WEBP.'),
            );
        }

        return callback(null, true);
    },
});

const friendlyUploadError = (error) =>
    error.code === 'LIMIT_FILE_SIZE'
        ? new Error(`La imagen no puede superar ${MAX_FILE_SIZE_MB} MB.`)
        : error;

/*
 * Si la imagen no es válida no se corta la petición: el error queda en
 * req.uploadError y la validación de la ruta lo muestra en el formulario.
 */
const receive = (multerHandler) => (req, res, next) => {
    multerHandler(req, res, (error) => {
        if (error) {
            req.uploadError = friendlyUploadError(error);
        }

        next();
    });
};

module.exports = {
    uploadCommerceLogo: receive(upload.single('logo')),
    uploadCommerceTypeIcon: receive(upload.single('icon')),
    uploadProductImage: receive(upload.single('image')),
    uploadProfileImage: receive(upload.single('profileImage')),
    uploadRegistrationImage: receive(
        upload.fields([
            { name: 'profileImage', maxCount: 1 },
            { name: 'logo', maxCount: 1 },
        ]),
    ),
};
