// Construir un multipart/form-data para enviar campos e imágenes al API.
const toFormData = (fields = {}, files = {}) => {
    const formData = new FormData();

    Object.entries(fields).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            formData.append(key, String(value));
        }
    });

    Object.entries(files).forEach(([field, file]) => {
        if (file) {
            formData.append(
                field,
                new Blob([file.buffer], { type: file.mimetype }),
                file.originalname,
            );
        }
    });

    return formData;
};

module.exports = {
    toFormData,
};
