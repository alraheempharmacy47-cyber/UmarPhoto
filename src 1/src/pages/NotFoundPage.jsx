import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: 24 }}>
      <div>
        <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-accent)', fontWeight: 700, marginBottom: 10 }}>404</p>
        <h1 style={{ fontSize: 26, marginBottom: 10 }}>This page doesn't exist</h1>
        <p style={{ marginBottom: 24 }}>The link you followed may be broken, or the page may have moved.</p>
        <Link to="/" className="btn btn-primary">Back to home</Link>
      </div>
    </main>
  );
}
