import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../ui/button';

export default function ThemeToggle({ className, size = 'icon', navbarDark }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size={size}
      onClick={toggleTheme}
      className={navbarDark ? 'text-white/60 hover:bg-white/10 hover:text-white' : className}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}
