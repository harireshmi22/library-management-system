/**
 * Creates an HTTP request listener with readiness-aware `/health` handling.
 *
 * @param {object} options
 * @param {() => boolean} options.isReady - Reports whether dependencies (e.g. DB) are ready.
 * @param {() => boolean} options.isShuttingDown - Reports whether the server is shutting down.
 * @returns {import('node:http').RequestListener}
 */
export function createRequestListener({ isReady, isShuttingDown }) {
    return (req, res) => {
        const pathname = req.url?.split('?')[0];

        if (pathname === '/health') {
            const shuttingDown = isShuttingDown();
            const dbReady = isReady();
            const healthy = !shuttingDown && dbReady;

            res.writeHead(healthy ? 200 : 503, { 'Content-Type': 'application/json' });
            res.end(
                JSON.stringify({
                    status: healthy ? 'ok' : 'unavailable',
                    dbReady,
                    shuttingDown,
                })
            );
            return;
        }

        if (isShuttingDown()) {
            res.writeHead(503, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'shutting_down' }));
            return;
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Service running' }));
    };
}
