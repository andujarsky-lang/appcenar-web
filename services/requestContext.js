const { AsyncLocalStorage } = require('node:async_hooks');

const requestStorage = new AsyncLocalStorage();

const runWithRequestContext = (req, res, next) => {
    requestStorage.run(req, next);
};

const getAuthToken = () => {
    const req = requestStorage.getStore();

    return req?.session?.token || null;
};

module.exports = {
    runWithRequestContext,
    getAuthToken,
};