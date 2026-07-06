// Central configuration for the upload portal.
// Keeping these in one place makes it easy to tune limits without
// hunting through components.

export const COMPANY = {
  name: 'UMER ENTERPRISES',
  tagline: 'Upload it once. We handle the rest.',
  supportPhone: '+92 300 1234567',
  supportEmail: 'support@umerenterprises.com',
  address: 'Mandian Road, Abbottabad, KPK, Pakistan',
  qrTarget: 'https://upload.umerenterprises.com',
};

// Files older than this are purged by the scheduled cleanup function.
export const FILE_TTL_HOURS = 24;

// Accepted upload types, mapped to human-readable labels + icon keys.
export const ALLOWED_TYPES = {
  'application/pdf': { label: 'PDF', icon: 'pdf', ext: 'pdf' },
  'image/jpeg': { label: 'JPG', icon: 'image', ext: 'jpg' },
  'image/png': { label: 'PNG', icon: 'image', ext: 'png' },
  'image/webp': { label: 'WEBP', icon: 'image', ext: 'webp' },
  'application/msword': { label: 'DOC', icon: 'doc', ext: 'doc' },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { label: 'DOCX', icon: 'doc', ext: 'docx' },
  'application/zip': { label: 'ZIP', icon: 'zip', ext: 'zip' },
  'application/x-zip-compressed': { label: 'ZIP', icon: 'zip', ext: 'zip' },
};

export const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB
export const MAX_FILES_PER_UPLOAD = 10;

export const CATEGORIES_FALLBACK = [
  'Photocopy',
  'Color Print',
  'Black & White Print',
  'Spiral Binding',
  'Lamination',
  'Passport Photos',
  'Other',
];

export const UPLOAD_STATUS = {
  RECEIVED: 'received',
  PENDING: 'pending',
  PRINTED: 'printed',
  EXPIRED: 'expired',
  DELETED: 'deleted',
};

export const STORAGE_BUCKET = 'customer-uploads';
