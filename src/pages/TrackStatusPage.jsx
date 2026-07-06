import { useState } from 'react';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import { fetchJobStatus } from '../services/uploadService.js';
import { formatDateTime, formatCountdown } from '../utils/formatters.js';

/**
 * Lets a customer check the status of a job they already submitted.
 * This intentionally exposes only metadata (filename, status, timing) —
 * never a download link or file preview — since customers may not
 * reopen their own uploads once sent.
 */
export default function TrackStatusPage() {
  const [jobId, setJobId] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    setError('');
    setResult(null);
    if (!jobId.trim()) return;
    setLoading(true);
    try {
      const data = await fetchJobStatus(jobId.trim().toUpperCase());
      setResult(data);
    } catch {
      setError('No job found with that ID. Double-check the code from your confirmation screen.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="container" style={{ padding: '56px 0 100px', maxWidth: 520 }}>
        <span className="eyebrow">Track a job</span>
        <h1 style={{ fontSize: 28, marginTop: 10, marginBottom: 8 }}>Check your upload status</h1>
        <p style={{ marginBottom: 28 }}>Enter the job ID from your confirmation screen, e.g. UE-20260706-0001.</p>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
          <input
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
            placeholder="UE-20260706-0001"
            aria-label="Job ID"
            style={{
              flex: 1,
              padding: '12px 16px',
              borderRadius: 12,
              border: '1px solid var(--surface-border)',
              background: 'var(--surface-card-solid)',
              fontFamily: 'var(--font-mono)',
              fontSize: 14,
            }}
          />
          <button className="btn btn-primary" disabled={loading}>{loading ? 'Searching…' : 'Search'}</button>
        </form>

        {error && <p role="alert" style={{ color: 'var(--color-danger)', fontSize: 14, marginBottom: 20 }}>{error}</p>}

        {result && (
          <div className="glass-card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{result.job_id}</span>
              <StatusBadge status={result.status} />
            </div>
            <Row label="File" value={result.original_filename} />
            <Row label="Category" value={result.category} />
            <Row label="Uploaded" value={formatDateTime(result.uploaded_at)} />
            <Row label="Expiry" value={formatCountdown(result.expires_at)} />
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 16 }}>
              This shows your upload details only — the file itself can't be reopened or downloaded from here.
            </p>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 14, borderTop: '1px solid var(--surface-border)' }}>
      <span style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontWeight: 600 }}>{value}</span>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    received: 'badge-received',
    pending: 'badge-pending',
    printed: 'badge-printed',
    expired: 'badge-expired',
    deleted: 'badge-deleted',
  };
  return <span className={`badge ${map[status] || 'badge-pending'}`}>{status}</span>;
}
