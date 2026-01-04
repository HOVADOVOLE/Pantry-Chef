import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'sage');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'sage' ? 'dark' : 'sage');
  };

  return (
    <button 
      onClick={toggleTheme}
      className="btn btn-ghost btn-sm btn-circle opacity-70 hover:opacity-100"
      title="Přepnout téma"
    >
      {theme === 'sage' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
    </button>
  );
}
