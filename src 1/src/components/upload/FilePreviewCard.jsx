import { useEffect, useState } from 'react';
import { formatBytes } from '../../utils/formatters.js';
import { getFileIconKey } from '../../utils/fileValidation.js';

const ICONS = { pdf: '📕', image: '🖼️', doc: '📄', zip: '🗜️', file: '📁' };

/**
 * Shows one queued/uploading file: an image thumbnail (via object URL) or
 * a type icon for other formats, plus a live progress bar and per-file
 * cancel/retry controls.
 */
export default function FilePreviewCard({ item, onCancel, onRetry, onRemove }) {
  const { file, status, progress, error } = item; // status: queued | uploading | done | error | cancelled
  const [thumbnail, setThumbnail] = useState(null);
  const isImage = file.type.startsWith('image/');

  useEffect(() => {
    if (!isImage) return;
    const url = URL.createObjectURL(file);
    setThumbnail(url);
    return () => URL.revokeObjectURL(url);
  }, [file, isImage]);

  return (
    <div className="glass-card" style={{ padding: 16, display: 'flex', gap: 14, alignItems: 'center' }}>
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 12,
          overflow: 'hidden',
          flexShrink: 0,
          background: 'var(--surface-elevated)',
          display: 'grid',
          placeItems: 'center',
          fontSize: 24,
        }}
      >
        {thumbnail ? (
          <img src={thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <span aria-hidden="true">{ICONS[getFileIconKey(file.type)]}</span>
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {file.name}
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>{formatBytes(file.size)}</span>
        </div>

        {status === 'uploading' && (
          <div style={{ marginTop: 8 }}>
            <ProgressBar percent={progress} />
          </div>
        )}
        {status === 'error' && <p style={{ fontSize: 12, color: 'var(--color-danger)', marginTop: 6 }}>{error}</p>}
        {status === 'done' && <p style={{ fontSize: 12, color: 'var(--color-success)', marginTop: 6 }}>Uploaded ✓</p>}
        {status === 'cancelled' && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>Cancelled</p>}
      </div>

      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        {status === 'uploading' && (
          <button className="btn btn-ghost btn-sm" onClick={onCancel} aria-label={`Cancel upload of ${file.name}`}>Cancel</button>
        )}
        {(status === 'error' || status === 'cancelled') && (
          <button className="btn btn-ghost btn-sm" onClick={onRetry} aria-label={`Retry upload of ${file.name}`}>Retry</button>
        )}
        {status === 'queued' && (
          <button className="btn btn-ghost btn-sm" onClick={onRemove} aria-label={`Remove ${file.name}`}>Remove</button>
        )}
      </div>
    </div>
  );
}

export function ProgressBar({ percent }) {
  return (
    <div
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{ height: 6, background: 'var(--surface-border)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}
    >
      <div
        style={{
          width: `${percent}%`,
          height: '100%',
          background: 'linear-gradient(90deg, var(--color-accent), var(--color-accent-soft))',
          transition: 'width 0.2s var(--ease-out)',
        }}
      />
    </div>
  );
}
