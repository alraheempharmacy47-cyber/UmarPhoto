import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

/** Blocks access to /admin/* routes unless the user is signed in AND listed as an admin. */
export default function RequireAdmin({ children }) {
  const { isSignedIn, isAdmin, checking } = useAuth();

  if (checking) {
    return (
      <div style={{ display: 'grid', placeItems: 'center', minHeight: '100vh', color: 'var(--text-muted)' }}>
        Checking credentials…
      </div>
    );
  }

  if (!isSignedIn || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
