import { Link } from 'react-router-dom';
import { COMPANY } from '../../config/constants.js';

export default function Hero() {
  return (
    <section style={{ padding: '72px 0 40px', overflow: 'hidden' }}>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 48, alignItems: 'center' }}>
        <div>
          <span className="eyebrow">● Open 24/7 — no account needed</span>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 56px)', lineHeight: 1.05, marginTop: 18 }}>
            Drop off your files.
            <br />
            We'll have them <span style={{ color: 'var(--color-accent)' }}>ready to print.</span>
          </h1>
          <p style={{ fontSize: 17, marginTop: 20, maxWidth: 480 }}>
            Upload documents straight from your phone or laptop — no WhatsApp, no email, no app to
            install. Just a job ID, and your files are on our counter, deleted automatically 24 hours later.
          </p>
          <div style={{ display: 'flex', gap: 14, marginTop: 30, flexWrap: 'wrap' }}>
            <Link to="/upload" className="btn btn-primary">Upload your files →</Link>
            <Link to="/track" className="btn btn-ghost">Track a job ID</Link>
          </div>
          <div style={{ display: 'flex', gap: 28, marginTop: 40, flexWrap: 'wrap' }}>
            <Stat value="100 MB" label="max file size" />
            <Stat value="24 hrs" label="auto-delete window" />
            <Stat value="7" label="file types supported" />
          </div>
        </div>

        <DocketPreview />
      </div>
    </section>
  );
}

function Stat({ value, label }) {
  return (
    <div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</div>
    </div>
  );
}

/** The signature visual: an animated job docket stub, echoing a print-shop receipt. */
function DocketPreview() {
  return (
    <div
      className="glass-card"
      style={{
        padding: 28,
        transform: 'rotate(-1.5deg)',
        maxWidth: 360,
        marginInline: 'auto',
        animation: 'float 5s ease-in-out infinite',
      }}
    >
      <style>{`
        @keyframes float { 0%,100% { transform: rotate(-1.5deg) translateY(0); } 50% { transform: rotate(-1.5deg) translateY(-10px); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <span className="eyebrow" style={{ color: 'var(--color-success)' }}>● Received</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>{COMPANY.name}</span>
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
        UE-20260706-0042
      </div>
      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Job ID — save this to track your order</p>

      <DocketRow label="File" value="brochure_final.pdf" />
      <DocketRow label="Category" value="Color Print" />
      <DocketRow label="Expires" value="in 23h 58m" />

      <div
        style={{
          marginTop: 20,
          paddingTop: 16,
          borderTop: '1.5px dashed var(--surface-border)',
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Status</span>
        <span className="badge badge-received">Received</span>
      </div>
    </div>
  );
}

function DocketRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', fontSize: 13 }}>
      <span style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontWeight: 600 }}>{value}</span>
    </div>
  );
}
