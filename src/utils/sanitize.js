/**
 * Sanitizes generic user text input to strip HTML tags and prevent XSS.
 * @param {string} input - The input string to sanitize.
 * @returns {string} - The sanitized string.
 */
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<[^>]*>/g, '') // Strip HTML tags
    .trim();
};

/**
 * Sanitizes and validates an email address.
 * @param {string} email - The email to sanitize and validate.
 * @returns {string} - The lowercase sanitized email if valid, otherwise an empty string.
 */
export const sanitizeEmail = (email) => {
  if (typeof email !== 'string') return '';
  const cleaned = email.trim().toLowerCase();
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(cleaned) ? cleaned : '';
};

/**
 * Sanitizes order tracking IDs to prevent query injections and non-alphanumeric manipulation.
 * @param {string} id - The order ID to sanitize.
 * @returns {string} - The cleaned order ID.
 */
export const sanitizeOrderTrackingId = (id) => {
  if (typeof id !== 'string') return '';
  // Order ID format is typically like MHI-123456, allow letters, digits, and hyphens
  return id.replace(/[^a-zA-Z0-9-]/g, '').trim();
};

/**
 * Hashes a string using SHA-256 via Web Crypto API.
 * @param {string} string - The plain text string to hash.
 * @returns {Promise<string>} - The SHA-256 hash in hex format.
 */
export const hashSHA256 = async (string) => {
  if (typeof string !== 'string') return '';
  const utf8 = new TextEncoder().encode(string);
  const hashBuffer = await crypto.subtle.digest('SHA-256', utf8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((bytes) => bytes.toString(16).padStart(2, '0')).join('');
};

