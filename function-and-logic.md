# Mongoose Connection Pooling — Functions and Logic Guide

## 1. Environment & Option Parsing Logic

### `readPositiveInt(envKey, fallback)`

* **Purpose:** Safely reads an integer environment variable and guarantees a positive integer fallback.
* **How it works:** Reads `process.env[envKey]`, trims whitespace, parses base-10 integers with `Number.parseInt`, and checks `Number.isInteger(parsed) && parsed > 0`.
* **Why it matters:** Prevents `NaN`, `0`, negative values, or accidental whitespace from corrupting Mongoose or Node configuration.

### `getPoolOptions()`

* **Purpose:** Builds the pool and timeout configuration object passed to `mongoose.connect()`.
* **Key options:**
  * `maxPoolSize`: Caps concurrent pooled sockets per process to protect MongoDB connections and memory.
  * `minPoolSize`: Keeps a warm baseline of connections ready to reduce cold-socket latency.
  * `maxIdleTimeMS`: Recycles unused sockets after an idle window so resources are not held indefinitely.
  * `serverSelectionTimeoutMS`: Controls how quickly the driver fails when no suitable server/primary is reachable.
  * `socketTimeoutMS`: Caps how long a socket may remain silent during an active operation before timing out.
  * `maxConnecting`: Limits parallel connection handshakes during bursts or scale-ups.

---

## 2. Connection Lifecycle & State Logic

### `attachConnectionListeners(connection)`

* **Purpose:** Registers once-only event listeners (`connected`, `reconnected`, `disconnected`, `error`) on the Mongoose connection.
* **How it works:** Uses an `isListenersAttached` flag so repeated calls never register duplicate listeners or flood logs.
* **Why it matters:** Gives real-time visibility into cluster failovers, network drops, and connection errors.

### `isDBReady(connection)`

* **Purpose:** Reports whether the database connection is currently in the `CONNECTED` (`1`) state.
* **How it works:** Compares `connection.readyState` against `READY_STATE.CONNECTED`.
* **Why it matters:** Drives accurate `/health` (`200` vs `503`) readiness checks for load balancers and orchestrators.

### `connectDB(uri)`

* **Purpose:** Validates configuration, deduplicates in-flight/active connections, and opens the Mongoose pool.
* **Step-by-step flow:**
  1. Validate and trim `uri` (from argument or `process.env.MONGODB_URI`), throwing immediately if missing.
  2. Check `readyState`: if already `CONNECTED` (`1`) or `CONNECTING` (`2`), return the existing connection without starting a duplicate connect.
  3. Attach lifecycle listeners once.
  4. Call `mongoose.connect(uri, getPoolOptions())` and return `mongoose.connection`.

### `closeDB(connection)`

* **Purpose:** Gracefully closes open pool sockets when shutting down.
* **How it works:** Checks `readyState !== READY_STATE.DISCONNECTED` and calls `connection.close(false)` so in-flight operations can finish cleanly before sockets close.

---

## 3. Server Startup & Graceful Shutdown Logic

### `closeHttpServer(server)`

* **Purpose:** Wraps `server.close()` in a `Promise` so server draining can be `await`ed cleanly.
* **How it works:** Stops accepting new connections while letting active HTTP requests complete, resolving on success or rejecting on error.

### `createShutdownHandler({ server, closeConnection, onStateChange, timeoutMs })`

* **Purpose:** Coordinates an idempotent, timeout-guarded shutdown across `SIGTERM` and `SIGINT`.
* **Step-by-step flow:**
  1. Guard with `isShuttingDown` so duplicate signals are ignored.
  2. Mark the app as shutting down (`onStateChange(true)`) so `/health` returns `503` and stops receiving new traffic.
  3. Start a `timeoutMs` timer (`.unref()`ed) that forces exit if sockets or handlers hang.
  4. Await `closeHttpServer(server)` first, then await `closeConnection()`.
  5. Clear the timer and exit with `0` on success, or clear the timer and exit with `1` on failure.

### `startServer()`

* **Purpose:** Orchestrates ordered startup and signal wiring.
* **Step-by-step flow:**
  1. Create the HTTP server and shutdown handler.
  2. Bind `SIGTERM` and `SIGINT` listeners.
  3. Await `connectDB()` before calling `server.listen(PORT)` so traffic never hits the app before the DB pool is ready.
  4. Exit with `1` if initial startup fails.
