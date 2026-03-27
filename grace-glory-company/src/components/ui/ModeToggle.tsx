import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../theme/ThemeProvider';

export const ModeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="flex items-center gap-2 px-4 py-2 bg-surface-2 border border-border rounded-full hover:bg-surface-3 transition-all duration-300 group"
      aria-label="Toggle theme"
    >
      <div className="relative w-5 h-5">
        <Sun 
          className={`absolute inset-0 transition-all duration-500 ${
            theme === 'dark' ? 'scale-100 rotate-0 opacity-100' : 'scale-0 rotate-90 opacity-0'
          }`} 
          size={20} 
        />
        <Moon 
          className={`absolute inset-0 transition-all duration-500 ${
            theme === 'light' ? 'scale-100 rotate-0 opacity-100' : 'scale-0 -rotate-90 opacity-0'
          }`} 
          size={20} 
        />
      </div>
      <span className="text-xs font-display font-bold uppercase tracking-widest text-text-primary">
        {theme === 'dark' ? 'Light' : 'Dark'}
      </span>
    </button>
  );
};
