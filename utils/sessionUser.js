// Identificador del usuario autenticado en la sesión.
const sessionUserId = (req) => req.session.user?.id;

// Datos escritos en un formulario que falló la validación (se usan una vez).
const takeFormDraft = (req) => {
    const draft = req.session.formDraft || {};
    delete req.session.formDraft;

    return draft;
};

module.exports = {
    sessionUserId,
    takeFormDraft,
};
