import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/common/Logo.jsx';
import { signIn, isAuthorizedAdmin, signOut } from '../services/authService.js';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn(email, password);
      const authorized = await isAuthorizedAdmin();
      if (!authorized) {
        await signOut();
        setError('This account is not authorized for admin access.');
        return;
      }
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError('Incorrect email or password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'var(--surface-bg)', padding: 24 }}>
      <div className="glass-card" style={{ padding: 36, width: '100%', maxWidth: 380 }}>
        <div style={{ marginBottom: 28 }}>
          <Logo size="lg" />
        </div>
        <h1 style={{ fontSize: 20, marginBottom: 4 }}>Admin sign in</h1>
        <p style={{ fontSize: 13, marginBottom: 24 }}>Restricted to authorized staff.</p>

        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', marginBottom: 16 }}>
            <span style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
              autoComplete="username"
            />
          </label>
          <label style={{ display: 'block', marginBottom: 20 }}>
            <span style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              autoComplete="current-password"
            />
          </label>

          {error && <p role="alert" style={{ color: 'var(--color-danger)', fontSize: 13, marginBottom: 16 }}>{error}</p>}

          <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  );
}

const inputStyle = {
  width: '100%',
  padding: '11px 14px',
  borderRadius: 12,
  border: '1px solid var(--surface-border)',
  background: 'var(--surface-card-solid)',
  color: 'var(--text-primary)',
  fontSize: 14,
};
