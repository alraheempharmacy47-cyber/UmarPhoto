import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Logo from '../common/Logo.jsx';
import ThemeToggle from '../common/ThemeToggle.jsx';
import { signOut } from '../../services/authService.js';

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/admin/uploads', label: 'Uploads', icon: '🗂️' },
  { to: '/admin/categories', label: 'Categories', icon: '🏷️' },
];

export default function AdminLayout() {
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', minHeight: '100vh' }}>
      <aside
        style={{
          borderRight: '1px solid var(--surface-border)',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          position: 'sticky',
          top: 0,
          height: '100vh',
        }}
      >
        <div style={{ padding: '0 8px 24px' }}>
          <Logo />
        </div>

        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '11px 14px',
              borderRadius: 12,
              fontSize: 14,
              fontWeight: 600,
              color: isActive ? 'var(--color-accent)' : 'var(--text-secondary)',
              background: isActive ? 'rgba(37, 99, 235, 0.10)' : 'transparent',
            })}
          >
            <span aria-hidden="true">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}

        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px' }}>
          <ThemeToggle />
          <button className="btn btn-ghost btn-sm" onClick={handleSignOut}>Sign out</button>
        </div>
      </aside>

      <main style={{ padding: '32px 40px', background: 'var(--surface-bg)' }}>
        <Outlet />
      </main>
    </div>
  );
}
