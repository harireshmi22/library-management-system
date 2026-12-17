import mongoose from 'mongoose';
import { getPoolOptions } from './poolOptions.js';

export const READY_STATE = Object.freeze({
    DISCONNECTED: 0,
    CONNECTED: 1,
    CONNECTING: 2,
    DISCONNECTING: 3,
});

let isListenersAttached = false;

/**
 * Registers once-only lifecycle event listeners on the Mongoose connection.
 *
 * @param {import('mongoose').Connection} [connection=mongoose.connection]
 */
export function attachConnectionListeners(connection = mongoose.connection) {
    if (isListenersAttached) {
        return;
    }
    isListenersAttached = true;

    connection.on('connected', () => {
        console.info('[MongoDB] Connected to database');
    });

    connection.on('reconnected', () => {
        console.info('[MongoDB] Reconnected to database');
    });

    connection.on('disconnected', () => {
        console.warn('[MongoDB] Disconnected from database');
    });

    connection.on('error', (err) => {
        console.error('[MongoDB] Connection error:', err.message);
    });
}

/**
 * Reports whether the database connection is currently in the CONNECTED state.
 *
 * @param {import('mongoose').Connection} [connection=mongoose.connection]
 * @returns {boolean}
 */
export function isDBReady(connection = mongoose.connection) {
    return connection.readyState === READY_STATE.CONNECTED;
}

/**
 * Validates configuration, deduplicates active/in-flight connections, and opens the Mongoose pool.
 *
 * @param {string} [uri=process.env.MONGODB_URI]
 * @returns {Promise<import('mongoose').Connection>}
 */
export async function connectDB(uri = process.env.MONGODB_URI) {
    const trimmedUri = typeof uri === 'string' ? uri.trim() : '';
    if (!trimmedUri) {
        throw new Error('Missing required environment variable: MONGODB_URI');
    }

    const { connection } = mongoose;
    if (
        connection.readyState === READY_STATE.CONNECTED ||
        connection.readyState === READY_STATE.CONNECTING
    ) {
        return connection;
    }

    attachConnectionListeners(connection);
    await mongoose.connect(trimmedUri, getPoolOptions());

    return connection;
}

/**
 * Gracefully closes open pool sockets when shutting down.
 *
 * @param {import('mongoose').Connection} [connection=mongoose.connection]
 */
export async function closeDB(connection = mongoose.connection) {
    if (connection.readyState !== READY_STATE.DISCONNECTED) {
        await connection.close(false);
        console.info('[MongoDB] Connection pool closed');
    }
}
