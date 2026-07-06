import { useTheme } from '../../hooks/useTheme.js';

/** Accessible light/dark mode switch. */
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      className="btn-ghost"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      style={{
        width: 40,
        height: 40,
        borderRadius: '50%',
        padding: 0,
        display: 'grid',
        placeItems: 'center',
        fontSize: 17,
      }}
    >
      {isDark ? '☀️' : '🌙'}
    </button>
  );
}
