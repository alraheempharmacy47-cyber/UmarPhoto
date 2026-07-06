import { ALLOWED_TYPES, MAX_FILE_SIZE_BYTES } from '../config/constants.js';

/**
 * Validates a single File object against allowed MIME types and size limit.
 * Returns { valid: boolean, reason?: string }.
 */
export function validateFile(file) {
  if (!file) return { valid: false, reason: 'No file provided.' };

  const typeInfo = ALLOWED_TYPES[file.type];
  if (!typeInfo) {
    return {
      valid: false,
      reason: `"${file.name}" is not a supported file type. Allowed: PDF, JPG, PNG, WEBP, DOC, DOCX, ZIP.`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      reason: `"${file.name}" is larger than 100 MB.`,
    };
  }

  if (file.size === 0) {
    return { valid: false, reason: `"${file.name}" is empty.` };
  }

  return { valid: true };
}

/**
 * Produces a filesystem- and URL-safe filename for storage.
 * Keeps the extension, strips anything that isn't alphanumeric,
 * dash, underscore, or dot, and prefixes with a random token so two
 * customers uploading "invoice.pdf" never collide.
 */
export function sanitizeFilename(originalName) {
  const lastDot = originalName.lastIndexOf('.');
  const ext = lastDot > -1 ? originalName.slice(lastDot + 1).toLowerCase() : '';
  const base = (lastDot > -1 ? originalName.slice(0, lastDot) : originalName)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'file';

  const randomToken = crypto.randomUUID().split('-')[0];
  return ext ? `${base}-${randomToken}.${ext}` : `${base}-${randomToken}`;
}

/** Returns the icon key used to render a file-type badge/thumbnail. */
export function getFileIconKey(mimeType) {
  return ALLOWED_TYPES[mimeType]?.icon ?? 'file';
}
