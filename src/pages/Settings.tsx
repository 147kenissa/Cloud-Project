import { motion } from 'framer-motion';
import { useNotes } from '../context/NotesContext';
import { useAuth } from '../context/AuthContext';
import { THEMES, useTheme } from '../context/ThemeContext';
import { Download, Upload, Moon, Sun, HardDrive, Keyboard } from 'lucide-react';
import toast from 'react-hot-toast';
import { exportToJSON, exportToMarkdown, importFromJSON, importFromMarkdown } from '../lib/utils';
import { useRef } from 'react';

export function Settings() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const { notes, addNote } = useNotes();
  const fileInputJSON = useRef<HTMLInputElement>(null);
  const fileInputMD = useRef<HTMLInputElement>(null);

  const handleExportJSON = () => {
    exportToJSON(notes);
    toast.success('Exported to JSON!');
  };

  const handleExportMD = () => {
    exportToMarkdown(notes);
    toast.success('Exported to Markdown!');
  };

  const handleImport = async (file: File, type: 'json' | 'md') => {
    try {
      toast.loading('Importing notes...', { id: 'import' });
      const importedNotes = type === 'json' ? await importFromJSON(file) : await importFromMarkdown(file);
      
      let importedCount = 0;
      for (const n of importedNotes) {
        // Prevent importing exact duplicates by checking titles
        if (!notes.some(existing => existing.title === n.title && existing.content === n.content)) {
          await addNote(n.title || 'Imported Note', n.content || '', n.pinned || false, n.favorite || false);
          importedCount++;
        }
      }
      toast.success(`Successfully imported ${importedCount} notes!`, { id: 'import' });
    } catch (err: any) {
      toast.error(err.message || 'Failed to import notes', { id: 'import' });
    }
  };

  const storageBytes = new Blob([JSON.stringify(notes)]).size;
  const storageKb = (storageBytes / 1024).toFixed(1);
  const storagePercentage = Math.min((storageBytes / (5 * 1024 * 1024)) * 100, 100); // 5MB mock limit

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-10 py-8"
    >
      <h1 className="text-3xl font-bold tracking-tight mb-8">Settings</h1>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Profile</h2>
        <div className="bento-card p-6 flex flex-col sm:flex-row items-center gap-6">
          <img 
            src={user?.photoURL || "https://ui-avatars.com/api/?name=" + (user?.displayName || 'User')} 
            alt="Profile" 
            className="w-20 h-20 rounded-full bg-border shadow-md"
          />
          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-xl font-bold">{user?.displayName || 'Cloud Notes User'}</h3>
            <p className="text-foreground/60">{user?.email}</p>
          </div>
          <button className="px-4 py-2 rounded-xl bg-primary/10 text-primary font-medium hover:bg-primary/20 transition-colors">
            Upgrade to Pro
          </button>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Appearance</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {THEMES.map(t => (
            <button 
              key={t}
              onClick={() => setTheme(t)}
              className={`p-4 rounded-2xl border transition-all ${theme === t ? 'border-primary bg-primary/10 shadow-md scale-[1.02]' : 'border-border/50 bg-glass hover:bg-foreground/5'}`}
            >
              <div className="flex items-center justify-center mb-2">
                {t === 'light' ? <Sun size={24} className="text-orange-500" /> : <Moon size={24} className="text-indigo-400" />}
              </div>
              <p className="text-sm font-medium capitalize text-center">{t}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Storage Usage</h2>
        <div className="bento-card p-6">
          <div className="flex justify-between items-end mb-4">
            <div>
              <h3 className="font-semibold text-lg flex items-center gap-2"><HardDrive size={18} /> Local Cache</h3>
              <p className="text-sm text-foreground/60">Data is synced to Firestore, but cached locally.</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold">{storageKb} KB</span>
              <span className="text-sm text-foreground/60 block">of 5 MB</span>
            </div>
          </div>
          <div className="w-full bg-foreground/10 h-3 rounded-full overflow-hidden">
            <div 
              className="bg-primary h-full rounded-full transition-all duration-1000" 
              style={{ width: `${storagePercentage}%` }} 
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Data Management</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bento-card p-6 flex flex-col justify-between items-start gap-4">
            <div>
              <h3 className="font-semibold text-lg">Export to JSON</h3>
              <p className="text-sm text-foreground/60">Download a complete backup.</p>
            </div>
            <button onClick={handleExportJSON} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl font-medium w-full justify-center hover:opacity-90">
              <Download size={16} /> JSON Export
            </button>
          </div>
          <div className="bento-card p-6 flex flex-col justify-between items-start gap-4">
            <div>
              <h3 className="font-semibold text-lg">Export to Markdown</h3>
              <p className="text-sm text-foreground/60">Download for Notion or Obsidian.</p>
            </div>
            <button onClick={handleExportMD} className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-xl font-medium w-full justify-center hover:opacity-90">
              <Download size={16} /> Markdown Export
            </button>
          </div>
          <div className="bento-card p-6 flex flex-col justify-between items-start gap-4">
            <div>
              <h3 className="font-semibold text-lg">Import JSON</h3>
              <p className="text-sm text-foreground/60">Restore from a backup.</p>
            </div>
            <input type="file" accept=".json" className="hidden" ref={fileInputJSON} onChange={(e) => { if(e.target.files?.[0]) handleImport(e.target.files[0], 'json') }} />
            <button onClick={() => fileInputJSON.current?.click()} className="flex items-center gap-2 px-4 py-2 border border-border/50 bg-foreground/5 text-foreground rounded-xl font-medium w-full justify-center hover:bg-foreground/10">
              <Upload size={16} /> Import JSON
            </button>
          </div>
          <div className="bento-card p-6 flex flex-col justify-between items-start gap-4">
            <div>
              <h3 className="font-semibold text-lg">Import Markdown</h3>
              <p className="text-sm text-foreground/60">Migrate from other apps.</p>
            </div>
            <input type="file" accept=".md,.txt" className="hidden" ref={fileInputMD} onChange={(e) => { if(e.target.files?.[0]) handleImport(e.target.files[0], 'md') }} />
            <button onClick={() => fileInputMD.current?.click()} className="flex items-center gap-2 px-4 py-2 border border-border/50 bg-foreground/5 text-foreground rounded-xl font-medium w-full justify-center hover:bg-foreground/10">
              <Upload size={16} /> Import Markdown
            </button>
          </div>
        </div>
      </section>

      <section className="space-y-4 pb-12">
        <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2"><Keyboard size={20} /> Keyboard Shortcuts</h2>
        <div className="bento-card p-0 overflow-hidden divide-y divide-border/30">
          {[
            { label: "Create new note", keys: ["Ctrl", "N"] },
            { label: "Search notes", keys: ["Ctrl", "/"] },
            { label: "Command Palette", keys: ["Ctrl", "K"] },
            { label: "Save current note", keys: ["Ctrl", "S"] },
            { label: "Close modal", keys: ["Esc"] },
            { label: "Delete note (on hover)", keys: ["Del"] },
          ].map((sc, i) => (
            <div key={i} className="flex justify-between items-center p-4 hover:bg-foreground/5 transition-colors">
              <span className="font-medium text-foreground/80">{sc.label}</span>
              <div className="flex gap-1.5">
                {sc.keys.map(k => (
                  <kbd key={k} className="px-2 py-1 bg-background border border-border/60 rounded-md text-xs font-semibold text-foreground/70 shadow-sm">{k}</kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
