import { COMPANY } from '../../config/constants.js';

/**
 * Wordmark logo — a stamped "docket corner" mark instead of a generic
 * icon, echoing the print-shop job-ticket motif used across the site.
 */
export default function Logo({ size = 'md' }) {
  const dims = size === 'lg' ? 44 : 32;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <svg width={dims} height={dims} viewBox="0 0 40 40" fill="none" role="img" aria-label={`${COMPANY.name} logo`}>
        <rect x="2" y="2" width="36" height="36" rx="10" fill="var(--color-primary)" />
        <path d="M12 14h16M12 20h16M12 26h10" stroke="var(--color-accent-soft)" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="30" cy="26" r="4.5" fill="var(--color-accent)" />
      </svg>
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: size === 'lg' ? 22 : 17,
          letterSpacing: '-0.01em',
          color: 'var(--text-primary)',
        }}
      >
        UMER <span style={{ color: 'var(--color-accent)' }}>ENTERPRISES</span>
      </span>
    </div>
  );
}
