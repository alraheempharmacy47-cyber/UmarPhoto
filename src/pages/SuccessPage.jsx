import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';

export default function SuccessPage() {
  const { jobId } = useParams();
  const uploadedAt = new Date().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <>
      <Navbar />
      <main className="container" style={{ padding: '64px 0 100px', maxWidth: 560, textAlign: 'center' }}>
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: '50%',
            background: 'rgba(34, 197, 94, 0.12)',
            display: 'grid',
            placeItems: 'center',
            margin: '0 auto 24px',
            fontSize: 42,
          }}
          aria-hidden="true"
        >
          ✅
        </div>

        <h1 style={{ fontSize: 28, marginBottom: 10 }}>Thank you — your files are in.</h1>
        <p style={{ marginBottom: 32 }}>Your documents have been received successfully. Keep the job ID below for your records.</p>

        <div className="glass-card" style={{ padding: 28, textAlign: 'left', marginBottom: 28 }}>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Job ID</p>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 26, fontWeight: 700, marginBottom: 20 }}>{jobId}</p>

          <div style={{ borderTop: '1.5px dashed var(--surface-border)', paddingTop: 16, display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
            <span style={{ color: 'var(--text-muted)' }}>Upload time</span>
            <span style={{ fontWeight: 600 }}>{uploadedAt}</span>
          </div>
        </div>

        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 32 }}>
          Your documents will automatically be deleted after 24 hours. No one — including you — can reopen or download them after this point.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/track" className="btn btn-ghost">Track this job</Link>
          <Link to="/" className="btn btn-primary">Back to home</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
