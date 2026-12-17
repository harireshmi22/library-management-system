/**
 * Wraps `server.close()` in a Promise so HTTP server draining can be awaited cleanly.
 *
 * @param {import('node:http').Server} server
 * @returns {Promise<void>}
 */
export function closeHttpServer(server) {
    return new Promise((resolve, reject) => {
        server.close((err) => {
            if (err) {
                reject(err);
                return;
            }
            resolve();
        });
    });
}

/**
 * Creates an idempotent, timeout-guarded shutdown handler for OS termination signals.
 *
 * @param {object} options
 * @param {import('node:http').Server} options.server
 * @param {() => Promise<void>} options.closeConnection
 * @param {(shuttingDown: boolean) => void} [options.onStateChange]
 * @param {number} [options.timeoutMs=10000]
 * @returns {(signal: string) => Promise<void>}
 */
export function createShutdownHandler({
    server,
    closeConnection,
    onStateChange,
    timeoutMs = 10000,
}) {
    let isShuttingDown = false;

    return async function shutdown(signal) {
        if (isShuttingDown) {
            return;
        }
        isShuttingDown = true;

        console.info(`[Shutdown] Received ${signal}. Closing server and DB pool...`);
        onStateChange?.(true);

        const forceExitTimer = setTimeout(() => {
            console.error('[Shutdown] Forced exit after timeout');
            process.exit(1);
        }, timeoutMs);
        forceExitTimer.unref();

        try {
            if (server.listening) {
                await closeHttpServer(server);
            }
            await closeConnection();
            clearTimeout(forceExitTimer);
            process.exit(0);
        } catch (err) {
            clearTimeout(forceExitTimer);
            console.error('[Shutdown] Error during graceful shutdown:', err);
            process.exit(1);
        }
    };
}
