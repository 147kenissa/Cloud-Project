import { Sun, Moon, Plus, Bell, Command } from 'lucide-react';
import { SearchBar } from './SearchBar';
import { useTheme, THEMES } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

interface TopBarProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onNewNote: () => void;
  onOpenCommandPalette: () => void;
}

export function TopBar({ searchQuery, setSearchQuery, onNewNote, onOpenCommandPalette }: TopBarProps) {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();

  const cycleTheme = () => {
    const currentIndex = THEMES.indexOf(theme);
    const nextIndex = (currentIndex + 1) % THEMES.length;
    setTheme(THEMES[nextIndex]);
  };

  return (
    <header className="h-20 flex items-center justify-between px-6 md:px-10 shrink-0 z-10 glass-panel border-b border-border/30 bg-background/50 backdrop-blur-xl">
      <div className="flex-1 max-w-md hidden md:block">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
      </div>
      
      <div className="flex items-center gap-2 md:gap-4 ml-auto">
        <button
          aria-label="Open Command Palette"
          onClick={onOpenCommandPalette}
          className="p-2.5 rounded-full hover:bg-foreground/5 transition-colors text-foreground/70 hover:text-foreground hidden sm:flex items-center gap-2 group"
          title="Command Palette (Ctrl+K)"
        >
          <Command size={18} />
          <span className="text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">Ctrl+K</span>
        </button>

        <button
          aria-label="Toggle Theme"
          onClick={cycleTheme}
          className="p-2.5 rounded-full hover:bg-foreground/5 transition-colors text-foreground/70 hover:text-foreground capitalize flex items-center gap-2"
          title={`Theme: ${theme}`}
        >
          {theme === 'dark' || theme === 'amoled' || theme === 'midnight' ? <Moon size={18} /> : <Sun size={18} />}
        </button>
        
        <button className="p-2.5 rounded-full hover:bg-foreground/5 transition-colors text-foreground/70 hover:text-foreground relative">
          <Bell size={18} />
          <span className="absolute top-2 right-2.5 w-2 h-2 bg-primary rounded-full ring-2 ring-background"></span>
        </button>

        {/* User Avatar */}
        <div className="w-8 h-8 rounded-full bg-border overflow-hidden ml-2 cursor-pointer shadow-sm border border-border/50 hover:ring-2 hover:ring-primary/50 transition-all">
          <img src={user?.photoURL || "https://ui-avatars.com/api/?name=" + (user?.displayName || 'User')} alt="Profile" />
        </div>
        
        {/* Mobile New Note Button */}
        <button
          onClick={onNewNote}
          className="md:hidden p-2.5 rounded-full bg-primary text-white shadow-lg shadow-primary/20 ml-2"
        >
          <Plus size={20} />
        </button>
      </div>
    </header>
  );
}
