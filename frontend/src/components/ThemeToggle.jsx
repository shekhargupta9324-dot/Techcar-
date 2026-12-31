import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = ({ variant = 'surface', compact = false }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  const variantClass =
    variant === 'sidebar'
      ? 'border border-white/15 bg-white/10 text-white/90 hover:bg-white/20 hover:text-white'
      : 'border border-line bg-paper text-ink-secondary hover:border-line-strong hover:text-ink hover:bg-paper-muted';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg transition-colors duration-150 ${
        compact ? 'h-9 w-9' : 'h-9 px-3 text-xs font-semibold font-heading'
      } ${variantClass}`}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
      {!compact && <span>{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
};

export default ThemeToggle;
