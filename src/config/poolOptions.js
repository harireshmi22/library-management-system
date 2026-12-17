import { readPositiveInt } from '../utils/env.js';

const DEFAULT_POOL_OPTIONS = {
    maxPoolSize: 50,
    minPoolSize: 5,
    maxIdleTimeMS: 30000,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    maxConnecting: 10,
};

/**
 * Builds the pool and timeout configuration object passed to `mongoose.connect()`.
 *
 * @returns {import('mongoose').ConnectOptions} Mongoose connection pool options.
 */

export function getPoolOptions() {
    const options = {
        maxPoolSize: readPositiveInt('DB_MAX_POOL_SIZE', DEFAULT_POOL_OPTIONS.maxPoolSize),
        minPoolSize: readPositiveInt('DB_MIN_POOL_SIZE', DEFAULT_POOL_OPTIONS.minPoolSize),
        maxIdleTimeMS: readPositiveInt('DB_MAX_IDLE_TIME_MS', DEFAULT_POOL_OPTIONS.maxIdleTimeMS),
        serverSelectionTimeoutMS: readPositiveInt(
            'DB_SERVER_SELECTION_TIMEOUT_MS',
            DEFAULT_POOL_OPTIONS.serverSelectionTimeoutMS
        ),
        socketTimeoutMS: readPositiveInt('DB_SOCKET_TIMEOUT_MS', DEFAULT_POOL_OPTIONS.socketTimeoutMS),
        maxConnecting: readPositiveInt('DB_MAX_CONNECTING', DEFAULT_POOL_OPTIONS.maxConnecting),
    };

    console.log('[PoolOptions]', options);
    return options;
}
