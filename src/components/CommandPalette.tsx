import { motion, AnimatePresence } from 'framer-motion';
import { Search, FileText, Settings, Moon, Trash2 } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCommand: (commandId: string) => void;
}

export function CommandPalette({ isOpen, onClose, onSelectCommand }: CommandPaletteProps) {
  const commands = [
    { id: 'new-note', icon: FileText, label: 'Create new note...' },
    { id: 'search-notes', icon: Search, label: 'Search notes...' },
    { id: 'switch-theme', icon: Moon, label: 'Switch theme' },
    { id: 'open-settings', icon: Settings, label: 'Open Settings' },
    { id: 'open-trash', icon: Trash2, label: 'View Trash' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-background/50 backdrop-blur-sm z-50 flex items-start justify-center pt-[20vh]"
          onClick={onClose}
        >
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: -20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: -20 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl glass-card rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="p-4 border-b border-border/30 flex items-center gap-3">
              <Search size={20} className="text-foreground/50" />
              <input 
                autoFocus
                placeholder="Type a command or search..." 
                className="w-full bg-transparent outline-none text-lg"
                onKeyDown={(e) => {
                  if (e.key === 'Escape') onClose();
                }}
              />
            </div>
            
            <div className="max-h-[60vh] overflow-y-auto custom-scrollbar p-2">
              <div className="text-xs font-semibold text-foreground/40 uppercase tracking-wider px-3 py-2">
                Suggestions
              </div>
              {commands.map((cmd) => (
                <button
                  key={cmd.id}
                  onClick={() => onSelectCommand(cmd.id)}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-foreground/5 transition-colors text-left group"
                >
                  <cmd.icon size={18} className="text-foreground/50 group-hover:text-primary transition-colors" />
                  <span className="font-medium text-foreground/80 group-hover:text-foreground transition-colors">{cmd.label}</span>
                </button>
              ))}
            </div>
            
            <div className="p-3 border-t border-border/30 text-xs text-foreground/40 flex justify-between bg-background/50">
              <span>Press <kbd className="font-mono bg-foreground/10 px-1 rounded">esc</kbd> to close</span>
              <span>Use <kbd className="font-mono bg-foreground/10 px-1 rounded">↑</kbd> <kbd className="font-mono bg-foreground/10 px-1 rounded">↓</kbd> to navigate</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
