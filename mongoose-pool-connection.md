# Mongoose Connection Pooling — Simple Guide, Code & Problem Scenarios

This guide explains how our Mongoose connection pool, server startup, health check, and graceful shutdown work together in plain, simple English. It also covers common real-world problems, when they happen, and how our code fixes them.

---

## 1. What is a Connection Pool?

Opening a brand-new connection to MongoDB takes time (network handshake, authentication, TLS). If your app opens and closes a new connection for every user request, your app becomes slow and MongoDB can run out of connections.

A **connection pool** keeps a group of ready-to-use database connections (sockets) open in memory:

- When a request needs the database, it borrows an open connection from the pool.
- When the query finishes, the connection goes back to the pool so the next request can reuse it.

---

## 2. How the Project is Organized (Single Responsibility Principle)

Each file has **one job**:

| File | Responsibility |
| --- | --- |
| `src/utils/env.js` | Safely reads positive integer environment variables (`readPositiveInt`). |
| `src/config/poolOptions.js` | Builds the Mongoose pool and timeout settings (`getPoolOptions`). |
| `src/config/database.js` | Connects, tracks state, attaches event listeners, and closes the DB pool (`connectDB`, `closeDB`, `isDBReady`, `attachConnectionListeners`). |
| `src/server/requestListener.js` | Handles HTTP requests and `/health` readiness checks (`createRequestListener`). |
| `src/server/shutdown.js` | Safely drains HTTP requests and closes the DB on `SIGTERM` / `SIGINT` (`closeHttpServer`, `createShutdownHandler`). |
| `server.js` | Connects all the pieces together and runs `startServer()`. |

---

## 3. Step-by-Step Code & Process Walkthrough

### Step 1: Safe Environment Reading (`src/utils/env.js`)

Environment variables are always strings (for example `"50"`, `" 10 "`, or `undefined`). `readPositiveInt` cleans them up and guarantees a safe positive number.

```js
export function readPositiveInt(envKey, fallback) {
    const rawValue = process.env[envKey];

    if (typeof rawValue !== 'string') {
        return fallback;
    }

    const trimmed = rawValue.trim();
    if (trimmed === '') {
        return fallback;
    }

    const parsed = Number.parseInt(trimmed, 10);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}
```

### Step 2: Pool & Timeout Options (`src/config/poolOptions.js`)

`getPoolOptions()` builds the settings object passed to `mongoose.connect(uri, options)`:

```js
import { readPositiveInt } from '../utils/env.js';

const DEFAULT_POOL_OPTIONS = {
    maxPoolSize: 50,
    minPoolSize: 5,
    maxIdleTimeMS: 30000,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    maxConnecting: 10,
};

export function getPoolOptions() {
    return {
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
}
```

**What each option means in simple words:**

- `maxPoolSize` (`50`): Maximum connections allowed at the same time. Stops your app from overwhelming MongoDB.
- `minPoolSize` (`5`): Minimum connections kept warm and ready so sudden traffic does not wait for a new handshake.
- `maxIdleTimeMS` (`30000`): Closes extra unused connections after 30 seconds to save memory.
- `serverSelectionTimeoutMS` (`5000`): Fails fast in 5 seconds (instead of waiting 30 seconds) if MongoDB is unreachable.
- `socketTimeoutMS` (`45000`): Stops a stuck query after 45 seconds of silence.
- `maxConnecting` (`10`): Limits how many connections can be opened at the exact same moment during a traffic spike.

### Step 3: Database Lifecycle (`src/config/database.js`)

```js
import mongoose from 'mongoose';
import { getPoolOptions } from './poolOptions.js';

export const READY_STATE = Object.freeze({
    DISCONNECTED: 0,
    CONNECTED: 1,
    CONNECTING: 2,
    DISCONNECTING: 3,
});
```

1. **`attachConnectionListeners(connection)`**: Listens for `connected`, `reconnected`, `disconnected`, and `error` events. Uses `isListenersAttached` so listeners are only added once.
2. **`isDBReady(connection)`**: Returns `true` only when `connection.readyState === READY_STATE.CONNECTED` (`1`).
3. **`connectDB(uri)`**:
   - Checks that `MONGODB_URI` is present and not blank.
   - If already `CONNECTED` (`1`) or `CONNECTING` (`2`), returns the existing connection instead of opening a duplicate pool.
   - Attaches listeners and calls `mongoose.connect(trimmedUri, getPoolOptions())`.
4. **`closeDB(connection)`**:
   - If not already disconnected, calls `connection.close(false)` so running queries finish before sockets close.

### Step 4: Health Check (`src/server/requestListener.js`)

Load balancers (like Kubernetes, AWS ALB, or Nginx) ping `/health` to know if your server can handle traffic:

- Returns **HTTP `200`** `{ status: 'ok' }` only when the DB is connected **and** the server is not shutting down.
- Returns **HTTP `503`** `{ status: 'unavailable' }` if the DB is disconnected or the server is shutting down.

### Step 5: Startup & Graceful Shutdown (`src/server/shutdown.js` & `server.js`)

**Startup order (`startServer` in `server.js`):**

1. Create the HTTP server and shutdown handler.
2. Register `SIGTERM` and `SIGINT` listeners.
3. Connect to MongoDB **first** (`await connectDB()`).
4. Start listening on `PORT` **second** (`server.listen(PORT)`).

**Shutdown order (`createShutdownHandler` in `src/server/shutdown.js`):**

1. Ignore duplicate stop signals using `isShuttingDown`.
2. Mark `shuttingDown = true` so `/health` immediately returns `503`.
3. Start a 10-second safety timer (`.unref()`ed) to force exit if something hangs.
4. Stop accepting new HTTP requests and wait for active requests to finish (`await closeHttpServer(server)`).
5. Close the Mongoose connection pool (`await closeDB()`).
6. Clear the safety timer and exit cleanly with code `0`.

---

## 4. Common Problem Scenarios & How to Fix Them

### Scenario 1: Bad or Missing Environment Variables Break Pool Settings

- **When it can happen:** Someone puts `DB_MAX_POOL_SIZE=0`, `DB_MAX_POOL_SIZE=-10`, `DB_MAX_POOL_SIZE=abc`, or leaves `DB_MAX_IDLE_TIME_MS` unset in `.env`.
- **What goes wrong:** `Number(undefined)` produces `NaN`. Passing `NaN`, `0`, or `-10` to Mongoose can cause invalid pool behavior or runtime errors.

**Problem code:**

```js
// Bad: if env var is missing, Number(undefined) is NaN!
// If env var is "-5", Number("-5") is truthy and passes a negative number.
const options = {
    maxIdleTimeMS: Number(process.env.DB_MAX_IDLE_TIME_MS),
    maxPoolSize: Number(process.env.DB_MAX_POOL_SIZE) || 50,
};
```

**Fixed code (from `src/utils/env.js` & `src/config/poolOptions.js`):**

```js
const parsed = Number.parseInt(trimmed, 10);
return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
```

---

### Scenario 2: Option Name Typo Silently Ignored by Mongoose

- **When it can happen:** A developer misspells a Mongoose option key, like `serverSelectionTimoutMS` (missing `e` in `Timeout`).
- **What goes wrong:** JavaScript objects allow any key name. The driver ignores the misspelled key and silently falls back to the 30-second default timeout instead of failing fast in 5 seconds.

**Problem code:**

```js
// Bad: typo in key name ("Timout" instead of "Timeout")
serverSelectionTimoutMS: 5000
```

**Fixed code (from `src/config/poolOptions.js`):**

```js
serverSelectionTimeoutMS: readPositiveInt(
    'DB_SERVER_SELECTION_TIMEOUT_MS',
    DEFAULT_POOL_OPTIONS.serverSelectionTimeoutMS
)
```

---

### Scenario 3: Duplicate Connection Calls & Duplicate Log Listeners

- **When it can happen:** Multiple parts of the app (or hot-reload / test suites) call `connectDB()` more than once.
- **What goes wrong:** Every call registers another set of `connected` / `error` listeners (causing duplicate log lines) or tries to open another connection while one is already connecting.

**Problem code:**

```js
// Bad: no readyState check and no listener guard
export async function connectDB() {
    mongoose.connection.on('connected', () => console.log('Connected'));
    await mongoose.connect(process.env.MONGODB_URI);
}
```

**Fixed code (from `src/config/database.js`):**

```js
if (
    connection.readyState === READY_STATE.CONNECTED ||
    connection.readyState === READY_STATE.CONNECTING
) {
    return connection;
}

attachConnectionListeners(connection); // guarded by isListenersAttached
await mongoose.connect(trimmedUri, getPoolOptions());
```

---

### Scenario 4: HTTP Server Accepts Traffic Before Database is Ready

- **When it can happen:** Calling `server.listen(PORT)` before `await connectDB()` finishes.
- **What goes wrong:** Users or load balancers hit the API during startup, and queries fail or buffer until they time out.

**Problem code:**

```js
// Bad: server starts listening before DB is connected
connectDB(); // forgot await!
server.listen(PORT);
```

**Fixed code (from `server.js`):**

```js
await connectDB();

await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(PORT, () => {
        server.off('error', reject);
        resolve();
    });
});
```

---

### Scenario 5: `/health` Always Returns `200 OK` Even When DB is Down or Shutting Down

- **When it can happen:** Checking `req.uri` (which does not exist on Node's `http.IncomingMessage`) or returning `200` unconditionally without checking DB state.
- **What goes wrong:** The load balancer thinks the server is healthy when it is actually broken or shutting down, and keeps sending user traffic to it.

**Problem code:**

```js
// Bad: req.uri is undefined, and it never checks DB readiness or shutdown state
if (req.uri === '/health') {
    res.writeHead(200);
    res.end(JSON.stringify({ status: 'ok' }));
}
```

**Fixed code (from `src/server/requestListener.js`):**

```js
const pathname = req.url?.split('?')[0];

if (pathname === '/health') {
    const shuttingDown = isShuttingDown();
    const dbReady = isReady();
    const healthy = !shuttingDown && dbReady;

    res.writeHead(healthy ? 200 : 503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: healthy ? 'ok' : 'unavailable', dbReady, shuttingDown }));
    return;
}
```

---

### Scenario 6: Broken or Hanging Shutdown Drops Requests or Leaks DB Connections

- **When it can happen:**
  1. Pressing `Ctrl+C` (`SIGINT`) or deploying a new container (`SIGTERM`) twice quickly.
  2. Accidentally calling `connectDB()` instead of `closeDB()` during shutdown.
  3. Closing the database before in-flight HTTP requests finish.
  4. Keep-alive sockets hanging forever so the process never exits.
- **What goes wrong:** Active user requests fail mid-flight, or the deployment hangs until Kubernetes/Docker force-kills the container.

**Problem code:**

```js
// Bad: not idempotent, calls connectDB() instead of closeDB(), never clears timer
async function shutdown(signal) {
    server.close(async () => {
        await connectDB(); // BUG: reconnects instead of closing!
        process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
}
```

**Fixed code (from `src/server/shutdown.js`):**

```js
export function createShutdownHandler({
    server,
    closeConnection,
    onStateChange,
    timeoutMs = 10000,
}) {
    let isShuttingDown = false;

    return async function shutdown(signal) {
        if (isShuttingDown) return; // Ignore duplicate signals
        isShuttingDown = true;

        onStateChange?.(true); // /health now returns 503

        const forceExitTimer = setTimeout(() => {
            console.error('[Shutdown] Forced exit after timeout');
            process.exit(1);
        }, timeoutMs);
        forceExitTimer.unref();

        try {
            if (server.listening) {
                await closeHttpServer(server); // 1. Drain HTTP requests
            }
            await closeConnection(); // 2. Close MongoDB pool
            clearTimeout(forceExitTimer);
            process.exit(0);
        } catch (err) {
            clearTimeout(forceExitTimer);
            console.error('[Shutdown] Error during graceful shutdown:', err);
            process.exit(1);
        }
    };
}
```
