import { useTheme } from '../context/ThemeContext';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button type="button" onClick={toggleTheme} className="btn">
      {theme === 'light' ? 'Theme: Light' : 'Theme: Dark'}
    </button>
  );
}
