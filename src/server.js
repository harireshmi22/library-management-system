import 'dotenv/config';
import http from 'node:http';
import { readPositiveInt } from './utils/env.js';
import { connectDB, closeDB, isDBReady } from './config/database.js';
import { createRequestListener } from './server/requestListener.js';
import { createShutdownHandler } from './server/shutdown.js';

const PORT = readPositiveInt('PORT', 3000);
const SHUTDOWN_TIMEOUT_MS = readPositiveInt('SHUTDOWN_TIMEOUT_MS', 10000);

/**
 * Orchestrates ordered startup (DB pool first, HTTP server second) and signal wiring.
 */
export async function startServer() {
    let shuttingDown = false;

    const requestListener = createRequestListener({
        isReady: () => isDBReady(),
        isShuttingDown: () => shuttingDown,
    });

    const server = http.createServer(requestListener);

    const shutdown = createShutdownHandler({
        server,
        closeConnection: () => closeDB(),
        onStateChange: (state) => {
            shuttingDown = state;
        },
        timeoutMs: SHUTDOWN_TIMEOUT_MS,
    });

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    try {
        await connectDB();

        await new Promise((resolve, reject) => {
            server.once('error', reject);
            server.listen(PORT, () => {
                server.off('error', reject);
                console.info(`[Server] Listening on port ${PORT}`);
                resolve();
            });
        });
    } catch (err) {
        console.error('[Startup] Failed to start server:', err);
        process.exit(1);
    }

    return server;
}

startServer();
