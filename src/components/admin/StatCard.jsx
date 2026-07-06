export default function StatCard({ label, value, icon, tone = 'default' }) {
  const toneColor = {
    default: 'var(--color-accent)',
    success: 'var(--color-success)',
    warning: 'var(--color-warning)',
    danger: 'var(--color-danger)',
  }[tone];

  return (
    <div className="glass-card" style={{ padding: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>{label}</span>
        <span
          style={{
            width: 34, height: 34, borderRadius: 10,
            background: `${toneColor}1A`, display: 'grid', placeItems: 'center', fontSize: 16,
          }}
          aria-hidden="true"
        >
          {icon}
        </span>
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 30, fontWeight: 700, marginTop: 14, color: 'var(--text-primary)' }}>
        {value}
      </div>
    </div>
  );
}
