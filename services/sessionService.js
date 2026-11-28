const createUserSession = (req, user, token) => {
    return new Promise((resolve, reject) => {
        req.session.regenerate((error) => {
            if (error) {
                return reject(error);
            }

            req.session.user = {
                id: user.id,
                userName: user.userName,
                email: user.email,
                role: user.role,
            };

            req.session.token = token;

            req.session.save((saveError) => {
                if (saveError) {
                    return reject(saveError);
                }

                resolve();
            });
        });
    });
};

const destroyUserSession = (req) => {
    return new Promise((resolve, reject) => {
        req.session.destroy((error) => {
            if (error) {
                return reject(error);
            }

            resolve();
        });
    });
};

module.exports = {
    createUserSession,
    destroyUserSession,
};