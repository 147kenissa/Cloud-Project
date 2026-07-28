import { motion, AnimatePresence } from 'framer-motion';
import { NoteCard } from './NoteCard';
import type { Note } from '../context/NotesContext';

import React from 'react';

interface DashboardGridProps {
  title?: string;
  notes: Note[];
  onOpen: (note: Note) => void;
  onHover: (id: string | null) => void;
}

export const DashboardGrid = React.memo(({ title, notes, onOpen, onHover }: DashboardGridProps) => {
  return (
    <div className="mb-8 last:mb-0">
      {title && (
        <h2 className="text-xl font-semibold mb-4 text-foreground/80 tracking-tight">
          {title}
        </h2>
      )}
      <motion.div 
        layout
        className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6"
      >
        <AnimatePresence>
          {notes.map(note => (
            <div 
              key={note.id}
              onMouseEnter={() => onHover(note.id)}
              onMouseLeave={() => onHover(null)}
              className="break-inside-avoid inline-block w-full"
            >
              <NoteCard 
                note={note} 
                onClick={onOpen} 
                layoutId={`note-${note.id}`}
              />
            </div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
});
