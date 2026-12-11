import { memo } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useAppDispatch, useAppTheme } from '../context/AppProvider.jsx';

/**
 * Sprint 1 Live Defense Checkpoint Component:
 * Consumes ONLY AppThemeContext + AppDispatchContext (never AppStateContext).
 * Result: ZERO re-renders on pagination shift, filter updates, endorsements, or chat messages!
 */
export const ThemeToggle = memo(function ThemeToggle({ onRenderProbe } = {}) {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();

  if (typeof onRenderProbe === 'function') {
    onRenderProbe();
  }

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
      aria-pressed={isDark}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="touch-target inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-primary)'
      }}
    >
      {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      <span>{isDark ? 'Dark' : 'Light'}</span>
    </button>
  );
});
