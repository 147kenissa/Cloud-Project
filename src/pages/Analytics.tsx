import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useNotes } from '../context/NotesContext';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { format, subDays, startOfDay } from 'date-fns';

export function Analytics() {
  const { notes } = useNotes();

  const stats = useMemo(() => {
    const total = notes.filter(n => !n.trash).length;
    const pinned = notes.filter(n => n.pinned && !n.trash).length;
    const favorites = notes.filter(n => n.favorite && !n.trash).length;
    const trash = notes.filter(n => n.trash).length;
    
    // Estimate storage (1 char = 1 byte roughly)
    const storageBytes = notes.reduce((acc, note) => acc + note.content.length + note.title.length, 0);
    const storageKb = (storageBytes / 1024).toFixed(1);

    return { total, pinned, favorites, trash, storageKb };
  }, [notes]);

  const weeklyActivity = useMemo(() => {
    const today = startOfDay(new Date());
    const data = Array.from({ length: 7 }).map((_, i) => {
      const date = subDays(today, 6 - i);
      const dateStr = format(date, 'EEE'); // Mon, Tue, etc.
      
      const count = notes.filter(n => {
        const noteDate = startOfDay(new Date(n.updatedAt));
        return noteDate.getTime() === date.getTime() && !n.trash;
      }).length;

      return { name: dateStr, count };
    });
    return data;
  }, [notes]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-10 py-8"
    >
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Analytics & Insights</h1>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
        <div className="bento-card p-6 bg-gradient-to-br from-primary/10 to-transparent">
          <h3 className="font-medium text-foreground/60 mb-1">Total Notes</h3>
          <div className="text-4xl font-bold text-primary">{stats.total}</div>
        </div>
        <div className="bento-card p-6 bg-gradient-to-br from-pink-500/10 to-transparent">
          <h3 className="font-medium text-foreground/60 mb-1">Favorites</h3>
          <div className="text-4xl font-bold text-pink-500">{stats.favorites}</div>
        </div>
        <div className="bento-card p-6 bg-gradient-to-br from-emerald-500/10 to-transparent">
          <h3 className="font-medium text-foreground/60 mb-1">Storage Used</h3>
          <div className="text-4xl font-bold text-emerald-500">{stats.storageKb} <span className="text-lg">KB</span></div>
        </div>
        <div className="bento-card p-6 bg-gradient-to-br from-red-500/10 to-transparent">
          <h3 className="font-medium text-foreground/60 mb-1">Trash</h3>
          <div className="text-4xl font-bold text-red-500">{stats.trash}</div>
        </div>
      </div>

      <div className="bento-card p-8">
        <h2 className="text-xl font-bold tracking-tight mb-6">Writing Activity (Last 7 Days)</h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyActivity}>
              <XAxis dataKey="name" stroke="currentColor" className="text-foreground/50 text-sm font-medium" tickLine={false} axisLine={false} />
              <YAxis stroke="currentColor" className="text-foreground/50 text-sm font-medium" tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip 
                cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }} 
                contentStyle={{ backgroundColor: 'var(--color-glass)', backdropFilter: 'blur(10px)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }} 
              />
              <Bar dataKey="count" radius={[6, 6, 6, 6]}>
                {weeklyActivity.map((_, index) => (
                  <Cell key={`cell-${index}`} fill="currentColor" className="text-primary hover:opacity-80 transition-opacity" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}
