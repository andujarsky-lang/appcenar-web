const path = require('node:path');
const dotenv = require('dotenv');

const supportedEnvironments = new Set(['development', 'qa', 'test']);
const environment = process.env.NODE_ENV || 'development';

if (!supportedEnvironments.has(environment)) {
    throw new Error(`Unsupported NODE_ENV "${environment}".`);
}

dotenv.config({
    path: [
        path.resolve(process.cwd(), `.env.${environment}`),
        path.resolve(process.cwd(), '.env'),
    ],
    quiet: true,
});

const required = (name) => {
    const value = process.env[name]?.trim();

    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }

    return value;
};

// En Railway la app queda detrás de un proxy HTTPS.
const isRailway = Boolean(
    process.env.RAILWAY_ENVIRONMENT_NAME || process.env.RAILWAY_ENVIRONMENT
);
const trustProxy = process.env.TRUST_PROXY?.trim()
    ? Number(process.env.TRUST_PROXY)
    : Number(isRailway);

if (!Number.isInteger(trustProxy) || trustProxy < 0 || trustProxy > 5) {
    throw new Error('TRUST_PROXY must be an integer between 0 and 5.');
}

const config = Object.freeze({
    environment,
    trustProxy,
    port: Number(process.env.PORT || 3000),
    apiBaseUrl: (process.env.API_BASE_URL || 'http://localhost:3000/api').replace(/\/+$/, ''),
    sessionSecret: required('SESSION_SECRET'),
    mongodb: Object.freeze({
        uri: required('MONGODB_URI'),
        databaseName: required('MONGODB_DB_NAME'),
    }),
});

module.exports = config;