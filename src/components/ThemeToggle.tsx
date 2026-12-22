import { useTheme } from '../context/ThemeContext';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button type="button" onClick={toggleTheme} className="theme-toggle">
      {theme === 'light' ? 'Dark mode' : 'Light mode'}
    </button>
  );
}
