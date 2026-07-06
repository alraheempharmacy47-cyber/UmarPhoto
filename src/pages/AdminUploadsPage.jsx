import { useEffect, useState, useCallback } from 'react';
import PreviewModal from '../components/admin/PreviewModal.jsx';
import {
  fetchUploads,
  getSignedUrl,
  markAsPrinted,
  renameUpload,
  deleteUpload,
} from '../services/adminService.js';
import { formatBytes, formatDateTime, formatCountdown } from '../utils/formatters.js';
import { CATEGORIES_FALLBACK, UPLOAD_STATUS } from '../config/constants.js';

const PAGE_SIZE = 15;

export default function AdminUploadsPage() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState({ column: 'uploaded_at', ascending: false });
  const [loading, setLoading] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { rows, total } = await fetchUploads({ searchTerm, category, status, sort, page, pageSize: PAGE_SIZE });
      setRows(rows);
      setTotal(total);
    } catch {
      setToast('Could not load uploads.');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, category, status, sort, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(0); }, [searchTerm, category, status]);

  function toggleSort(column) {
    setSort((s) => (s.column === column ? { column, ascending: !s.ascending } : { column, ascending: true }));
  }

  async function handlePrint(upload) {
    try {
      const url = await getSignedUrl(upload.storage_path, 120);
      const win = window.open(url, '_blank');
      // Browser handles the actual print dialog — we only trigger it.
      if (win) {
        win.addEventListener('load', () => win.print());
      }
      await markAsPrinted(upload.id);
      setToast(`${upload.job_id} marked as printed.`);
      load();
    } catch {
      setToast('Could not open file for printing.');
    }
  }

  async function handleRenameSave(upload) {
    if (!renameValue.trim()) { setRenamingId(null); return; }
    await renameUpload(upload.id, renameValue.trim());
    setRenamingId(null);
    load();
  }

  async function handleDeleteConfirmed() {
    try {
      await deleteUpload(confirmDelete);
      setToast(`${confirmDelete.job_id} deleted.`);
      setConfirmDelete(null);
      load();
    } catch {
      setToast('Delete failed. Please try again.');
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <h1 style={{ fontSize: 26, marginBottom: 4 }}>Uploads</h1>
      <p style={{ marginBottom: 24 }}>Search, preview, print, or remove customer submissions.</p>

      <div className="glass-card" style={{ padding: 18, marginBottom: 18, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by job ID, name, phone, or filename"
          style={{ ...filterInput, flex: '2 1 240px' }}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ ...filterInput, flex: '1 1 140px' }}>
          <option value="">All categories</option>
          {CATEGORIES_FALLBACK.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ ...filterInput, flex: '1 1 140px' }}>
          <option value="">All statuses</option>
          {Object.values(UPLOAD_STATUS).map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {toast && <p style={{ fontSize: 13, color: 'var(--color-accent)', marginBottom: 12 }}>{toast}</p>}

      <div className="glass-card scrollbar-thin" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--surface-border)' }}>
              <Th label="Job ID" onClick={() => toggleSort('job_id')} />
              <Th label="Customer" onClick={() => toggleSort('customer_name')} />
              <Th label="File" />
              <Th label="Category" onClick={() => toggleSort('category')} />
              <Th label="Size" onClick={() => toggleSort('size_bytes')} />
              <Th label="Uploaded" onClick={() => toggleSort('uploaded_at')} />
              <Th label="Expires" />
              <Th label="Status" onClick={() => toggleSort('status')} />
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={9} style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>Loading…</td></tr>
            )}
            {!loading && rows.length === 0 && (
              <tr><td colSpan={9} style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>No uploads match these filters.</td></tr>
            )}
            {rows.map((row) => (
              <tr key={row.id} style={{ borderBottom: '1px solid var(--surface-border)' }}>
                <td style={tdStyle}><span style={{ fontFamily: 'var(--font-mono)' }}>{row.job_id}</span></td>
                <td style={tdStyle}>{row.customer_name}<br /><span style={{ color: 'var(--text-muted)' }}>{row.phone}</span></td>
                <td style={tdStyle}>
                  {renamingId === row.id ? (
                    <input
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onBlur={() => handleRenameSave(row)}
                      onKeyDown={(e) => e.key === 'Enter' && handleRenameSave(row)}
                      autoFocus
                      style={{ ...filterInput, padding: '4px 8px' }}
                    />
                  ) : (
                    row.original_filename
                  )}
                </td>
                <td style={tdStyle}>{row.category}</td>
                <td style={tdStyle}>{formatBytes(row.size_bytes)}</td>
                <td style={tdStyle}>{formatDateTime(row.uploaded_at)}</td>
                <td style={tdStyle}>{formatCountdown(row.expires_at)}</td>
                <td style={tdStyle}><StatusBadge status={row.status} /></td>
                <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => setPreviewItem(row)}>Preview</button>{' '}
                  <button className="btn btn-ghost btn-sm" onClick={() => { setRenamingId(row.id); setRenameValue(row.original_filename); }}>Rename</button>{' '}
                  <button className="btn btn-danger btn-sm" onClick={() => setConfirmDelete(row)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
        <span>{total} total uploads</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost btn-sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span>Page {page + 1} of {totalPages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      </div>

      {previewItem && (
        <PreviewModal upload={previewItem} onClose={() => setPreviewItem(null)} onPrint={(u) => { handlePrint(u); setPreviewItem(null); }} />
      )}

      {confirmDelete && (
        <div role="dialog" aria-modal="true" style={overlayStyle} onClick={() => setConfirmDelete(null)}>
          <div className="glass-card" style={{ padding: 26, maxWidth: 380, background: 'var(--surface-card-solid)' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>Delete this upload?</h2>
            <p style={{ fontSize: 14, marginBottom: 20 }}>
              This permanently removes <strong>{confirmDelete.original_filename}</strong> ({confirmDelete.job_id}) from storage and the database. This cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn btn-danger btn-sm" onClick={handleDeleteConfirmed}>Delete permanently</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Th({ label, onClick }) {
  return (
    <th style={thStyle}>
      <button
        onClick={onClick}
        style={{ background: 'none', border: 'none', cursor: onClick ? 'pointer' : 'default', font: 'inherit', color: 'inherit', fontWeight: 700, padding: 0 }}
      >
        {label}
      </button>
    </th>
  );
}

function StatusBadge({ status }) {
  const map = { received: 'badge-received', pending: 'badge-pending', printed: 'badge-printed', expired: 'badge-expired', deleted: 'badge-deleted' };
  return <span className={`badge ${map[status] || 'badge-pending'}`}>{status}</span>;
}

const thStyle = { padding: '12px 14px', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' };
const tdStyle = { padding: '12px 14px', verticalAlign: 'top' };
const filterInput = { padding: '10px 14px', borderRadius: 10, border: '1px solid var(--surface-border)', background: 'var(--surface-card-solid)', fontSize: 13, color: 'var(--text-primary)' };
const overlayStyle = { position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(4px)', display: 'grid', placeItems: 'center', zIndex: 200, padding: 20 };
