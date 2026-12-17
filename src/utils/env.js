
/**
 * Safely reads an integer environment variable and guarantees a positive integer fallback.
 *
 * @param {string} envKey - Name of the environment variable.
 * @param {number} fallback - Positive integer fallback if the variable is missing or invalid.
 * @returns {number} A positive integer.
 */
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
