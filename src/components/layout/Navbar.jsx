import { Link } from 'react-router-dom';
import Logo from '../common/Logo.jsx';
import ThemeToggle from '../common/ThemeToggle.jsx';

export default function Navbar() {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        height: 'var(--header-height)',
        display: 'flex',
        alignItems: 'center',
        background: 'var(--surface-elevated)',
        backdropFilter: 'blur(16px) saturate(160%)',
        borderBottom: '1px solid var(--surface-border)',
      }}
    >
      <nav className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <Link to="/" aria-label="UMER ENTERPRISES home">
          <Logo />
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Link to="/track" className="btn btn-ghost btn-sm">Track a job</Link>
          <Link to="/upload" className="btn btn-primary btn-sm">Upload files</Link>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
