import { Home, FolderOpen, Plus, Settings } from 'lucide-react';
import clsx from 'clsx';

interface BottomNavProps {
  currentFilter: string;
  setFilter: (f: string) => void;
  onNewNote: () => void;
}

export function BottomNav({ currentFilter, setFilter, onNewNote }: BottomNavProps) {
  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Overview' },
    { id: 'all', icon: FolderOpen, label: 'Notes' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <>
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-xl border-t border-border/50 z-40 flex items-center justify-around px-2 pb-safe shadow-[0_-8px_30px_rgba(0,0,0,0.04)]">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setFilter(item.id)}
            className={clsx(
              "flex flex-col items-center justify-center w-16 h-full transition-colors",
              currentFilter === item.id ? "text-primary" : "text-foreground/50 hover:text-foreground/80"
            )}
          >
            <item.icon size={20} className="mb-1" />
            <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
          </button>
        ))}
      </div>

      <button
        onClick={onNewNote}
        className="md:hidden fixed bottom-20 right-4 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/30 z-40 hover:scale-105 active:scale-95 transition-transform"
      >
        <Plus size={24} />
      </button>
    </>
  );
}
