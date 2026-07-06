import { useEffect, useState } from 'react';
import { getSignedUrl } from '../../services/adminService.js';

/**
 * Admin-only file preview: images render inline, PDFs use an embedded
 * viewer, and Word/ZIP files show an icon with a download action instead
 * (browsers can't render them inline). The signed URL is short-lived and
 * only ever generated for an authenticated admin.
 */
export default function PreviewModal({ upload, onClose, onPrint }) {
  const [url, setUrl] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getSignedUrl(upload.storage_path).then(setUrl).catch(() => setError('Could not load preview.'));
  }, [upload]);

  const isImage = upload.mime_type?.startsWith('image/');
  const isPdf = upload.mime_type === 'application/pdf';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Preview of ${upload.original_filename}`}
      style={overlayStyle}
      onClick={onClose}
    >
      <div className="glass-card" style={{ ...modalStyle, background: 'var(--surface-card-solid)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--surface-border)' }}>
          <div>
            <p style={{ fontWeight: 600, fontSize: 14 }}>{upload.original_filename}</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>{upload.job_id}</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close preview">✕</button>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: 20, display: 'grid', placeItems: 'center', minHeight: 320 }}>
          {error && <p style={{ color: 'var(--color-danger)' }}>{error}</p>}
          {!error && !url && <p style={{ color: 'var(--text-muted)' }}>Loading preview…</p>}
          {url && isImage && (
            <img src={url} alt={upload.original_filename} style={{ maxWidth: '100%', maxHeight: '60vh', borderRadius: 12 }} />
          )}
          {url && isPdf && (
            <iframe title={`Preview of ${upload.original_filename}`} src={url} style={{ width: '100%', height: '60vh', border: 'none', borderRadius: 12 }} />
          )}
          {url && !isImage && !isPdf && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }} aria-hidden="true">📄</div>
              <p style={{ marginBottom: 16 }}>Preview isn't available for this file type.</p>
              <a href={url} download={upload.original_filename} className="btn btn-primary btn-sm">Download to view</a>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, padding: 16, borderTop: '1px solid var(--surface-border)', justifyContent: 'flex-end' }}>
          {url && <a href={url} download={upload.original_filename} className="btn btn-ghost btn-sm">Download</a>}
          <button className="btn btn-primary btn-sm" onClick={() => onPrint(upload)}>Print</button>
        </div>
      </div>
    </div>
  );
}

const overlayStyle = {
  position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.55)',
  backdropFilter: 'blur(4px)', display: 'grid', placeItems: 'center', zIndex: 200, padding: 20,
};

const modalStyle = {
  width: '100%', maxWidth: 640, maxHeight: '85vh', display: 'flex', flexDirection: 'column',
  borderRadius: 20, overflow: 'hidden',
};
