import { motion } from 'framer-motion';
import { 
  Home, Pin, Heart, Trash2, Plus, LogOut, Settings, 
  BarChart2, FolderOpen, Tags, Archive, HardDrive
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import clsx from 'clsx';

interface SidebarProps {
  currentFilter: string;
  setFilter: (filter: string) => void;
  onNewNote: () => void;
}

export function Sidebar({ currentFilter, setFilter, onNewNote }: SidebarProps) {
  const { user, signOut } = useAuth();
  const { cycleTheme } = useTheme();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const navSections = [
    {
      title: 'Overview',
      items: [
        { id: 'dashboard', icon: Home, label: 'Dashboard' },
        { id: 'analytics', icon: BarChart2, label: 'Analytics' },
      ]
    },
    {
      title: 'Notes',
      items: [
        { id: 'all', icon: FolderOpen, label: 'All Notes' },
        { id: 'pinned', icon: Pin, label: 'Pinned' },
        { id: 'favorites', icon: Heart, label: 'Favorites' },
        { id: 'tags', icon: Tags, label: 'Tags' },
      ]
    },
    {
      title: 'System',
      items: [
        { id: 'archive', icon: Archive, label: 'Archive' },
        { id: 'trash', icon: Trash2, label: 'Trash' },
        { id: 'storage', icon: HardDrive, label: 'Storage' },
        { id: 'settings', icon: Settings, label: 'Settings' },
      ]
    }
  ];

  return (
    <aside className="w-64 h-screen flex flex-col p-4 bg-sidebar/50 backdrop-blur-3xl border-r border-border/40 hidden md:flex sticky top-0 z-20 transition-colors duration-300 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
      
      {/* Brand */}
      <div className="flex items-center gap-3 px-3 py-2 mb-8">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-white font-bold shadow-lg shadow-primary/30">
          N
        </div>
        <span className="font-bold text-lg tracking-tight">Cloud Notes</span>
      </div>

      {/* New Note Button */}
      <button 
        aria-label="New Note"
        onClick={onNewNote}
        className="w-full flex items-center gap-2 bg-foreground text-background hover:bg-foreground/90 px-4 py-2.5 rounded-2xl font-medium mb-6 transition-all active:scale-95 shadow-xl shadow-foreground/10 group"
      >
        <div className="bg-background/20 p-1 rounded-lg group-hover:rotate-90 transition-transform">
          <Plus size={16} />
        </div>
        New Note
      </button>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-6 pb-4 pr-1">
        {navSections.map((section, idx) => (
          <div key={idx}>
            <h3 className="px-4 text-xs font-semibold text-foreground/40 uppercase tracking-wider mb-2">
              {section.title}
            </h3>
            <nav className="space-y-1">
              {section.items.map((item) => (
                <button
                  key={item.id}
                  aria-label={`Go to ${item.label}`}
                  onClick={() => setFilter(item.id)}
                  className={clsx(
                    "w-full flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 group relative",
                    currentFilter === item.id 
                      ? "text-primary" 
                      : "text-foreground/70 hover:bg-foreground/5 hover:text-foreground"
                  )}
                >
                  {currentFilter === item.id && (
                    <motion.div 
                      layoutId="sidebar-active"
                      className="absolute inset-0 bg-primary/10 rounded-xl"
                      initial={false}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <item.icon size={18} className="relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        ))}
      </div>

      {/* Footer / User Profile */}
      <div className="mt-4 pt-4 border-t border-border/40 relative">
        {isProfileOpen && (
          <>
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setIsProfileOpen(false)} 
            />
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute bottom-full left-0 w-full mb-2 bg-glass backdrop-blur-xl border border-border/50 rounded-xl shadow-2xl overflow-hidden z-20 flex flex-col p-1"
            >
              <button 
                onClick={() => { setFilter('settings'); setIsProfileOpen(false); }}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-foreground/70 hover:text-foreground hover:bg-foreground/5 rounded-lg transition-colors text-left"
              >
                <Settings size={14} /> Settings
              </button>
              <button 
                onClick={() => { cycleTheme(); setIsProfileOpen(false); }}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-foreground/70 hover:text-foreground hover:bg-foreground/5 rounded-lg transition-colors text-left"
              >
                <Tags size={14} /> Toggle Theme
              </button>
              <div className="h-px bg-border/50 my-1" />
              <button 
                onClick={() => { signOut(); setIsProfileOpen(false); }}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-500/10 rounded-lg transition-colors text-left"
              >
                <LogOut size={14} /> Logout
              </button>
            </motion.div>
          </>
        )}
        <div 
          onClick={() => setIsProfileOpen(!isProfileOpen)}
          className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-foreground/5 transition-colors cursor-pointer group glass-card relative z-20"
        >
          <img 
            src={user?.photoURL || "https://ui-avatars.com/api/?name=" + (user?.displayName || 'User')} 
            alt="Profile" 
            className="w-9 h-9 rounded-full bg-border shadow-sm"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.displayName || 'User'}</p>
            <p className="text-xs text-foreground/50 truncate">Free Plan</p>
          </div>
        </div>
      </div>
      
    </aside>
  );
}
