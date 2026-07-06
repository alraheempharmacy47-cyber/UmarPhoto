const PRESETS = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: '90d', label: '90 days' },
  { key: 'ytd', label: 'Year to date' },
  { key: 'custom', label: 'Custom' },
];

/**
 * Lets the admin pick a reporting window for print-job stats: quick
 * presets (today / 7d / 30d / 90d / YTD) or an explicit from–to range.
 */
export default function DateRangePicker({ preset, onPresetChange, customFrom, customTo, onCustomChange }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
      {PRESETS.map((p) => (
        <button
          key={p.key}
          onClick={() => onPresetChange(p.key)}
          className={preset === p.key ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
        >
          {p.label}
        </button>
      ))}

      {preset === 'custom' && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginLeft: 4 }}>
          <input
            type="date"
            value={customFrom}
            onChange={(e) => onCustomChange({ from: e.target.value, to: customTo })}
            aria-label="From date"
            style={dateInputStyle}
          />
          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>to</span>
          <input
            type="date"
            value={customTo}
            onChange={(e) => onCustomChange({ from: customFrom, to: e.target.value })}
            aria-label="To date"
            style={dateInputStyle}
          />
        </div>
      )}
    </div>
  );
}

const dateInputStyle = {
  padding: '8px 10px',
  borderRadius: 10,
  border: '1px solid var(--surface-border)',
  background: 'var(--surface-card-solid)',
  fontSize: 13,
  color: 'var(--text-primary)',
};
