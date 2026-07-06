import { QRCodeSVG } from 'qrcode.react';
import { COMPANY } from '../../config/constants.js';

export default function Contact() {
  return (
    <section className="container" style={{ padding: '0 0 80px' }} id="contact">
      <div
        className="glass-card"
        style={{
          padding: 40,
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gap: 32,
          alignItems: 'center',
          background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
        }}
      >
        <div>
          <span className="eyebrow" style={{ color: 'var(--color-accent-soft)' }}>Visit or call</span>
          <h2 style={{ fontSize: 26, marginTop: 12, color: '#fff' }}>{COMPANY.name}</h2>
          <p style={{ color: 'rgba(248,250,252,0.75)', marginTop: 10, maxWidth: 420 }}>
            {COMPANY.address}
            <br />
            {COMPANY.supportPhone} · {COMPANY.supportEmail}
          </p>
        </div>

        <div style={{ background: '#fff', padding: 14, borderRadius: 16, display: 'grid', placeItems: 'center' }}>
          <QRCodeSVG value={COMPANY.qrTarget} size={104} bgColor="#ffffff" fgColor="#0F172A" />
          <span style={{ fontSize: 10, color: 'var(--color-primary)', marginTop: 8, fontFamily: 'var(--font-mono)' }}>
            Scan to upload
          </span>
        </div>
      </div>
    </section>
  );
}
