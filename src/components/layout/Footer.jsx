import { Link } from 'react-router-dom';
import Logo from '../common/Logo.jsx';
import { COMPANY } from '../../config/constants.js';

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--surface-border)', marginTop: 80, padding: '48px 0 32px' }}>
      <div className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: 32, justifyContent: 'space-between' }}>
        <div style={{ maxWidth: 320 }}>
          <Logo />
          <p style={{ marginTop: 14, fontSize: 14 }}>{COMPANY.tagline}</p>
        </div>

        <div style={{ display: 'flex', gap: 56, flexWrap: 'wrap' }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: 10 }}>Portal</p>
            <FooterLink to="/upload">Upload files</FooterLink>
            <FooterLink to="/track">Track a job</FooterLink>
            <FooterLink to="/admin/login">Admin login</FooterLink>
          </div>
          <div>
            <p className="eyebrow" style={{ marginBottom: 10 }}>Contact</p>
            <p style={{ fontSize: 14, marginBottom: 6 }}>{COMPANY.supportPhone}</p>
            <p style={{ fontSize: 14, marginBottom: 6 }}>{COMPANY.supportEmail}</p>
            <p style={{ fontSize: 14 }}>{COMPANY.address}</p>
          </div>
        </div>
      </div>
      <div className="container" style={{ marginTop: 36, fontSize: 12, color: 'var(--text-muted)' }}>
        © {new Date().getFullYear()} {COMPANY.name}. Files are permanently deleted 24 hours after upload.
      </div>
    </footer>
  );
}

function FooterLink({ to, children }) {
  return (
    <Link to={to} style={{ display: 'block', fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8 }}>
      {children}
    </Link>
  );
}
