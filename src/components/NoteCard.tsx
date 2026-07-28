import React from 'react';
import { motion } from 'framer-motion';
import { Pin, Heart, Clock, Trash2, Archive, Folder } from 'lucide-react';
import type { Note } from '../context/NotesContext';
import { useNotes } from '../context/NotesContext';
import { formatDistanceToNow, stripHtml } from '../lib/utils';
import clsx from 'clsx';

interface NoteCardProps {
  note: Note;
  onClick: (note: Note) => void;
  layoutId?: string;
}

export const NoteCard = React.memo(({ note, onClick, layoutId }: NoteCardProps) => {
  const { togglePin, toggleFavorite, moveToTrash, deleteNote, toggleArchive } = useNotes();

  const handleAction = React.useCallback((e: React.MouseEvent, action: () => void) => {
    e.stopPropagation();
    action();
  }, []);

  const cleanContent = stripHtml(note.content);
  const wordCount = cleanContent.trim().split(/\s+/).length || 1;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200)); // 200 wpm

  return (
    <motion.div
      layoutId={layoutId}
      onClick={() => onClick(note)}
      className={clsx(
        "bento-card p-5 cursor-pointer flex flex-col h-64 transition-all duration-300",
        "hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1 relative group overflow-hidden border border-border/40 hover:border-primary/20",
        note.pinned && "ring-1 ring-primary/30"
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      <div className="flex justify-between items-start mb-3 relative z-10">
        <h3 className="font-semibold text-lg line-clamp-1 leading-tight flex-1 mr-2 tracking-tight group-hover:text-primary transition-colors">
          {note.title || "Untitled Note"}
        </h3>
        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-background/50 backdrop-blur-md rounded-lg p-0.5 border border-border/50 shadow-sm">
          <button 
            aria-label={note.pinned ? "Unpin note" : "Pin note"}
            onClick={(e) => handleAction(e, () => togglePin(note.id, note.pinned))}
            className="p-1.5 rounded-md hover:bg-foreground/5 transition-colors"
          >
            <Pin size={14} className={note.pinned ? "text-primary fill-primary/20" : "text-foreground/70"} />
          </button>
          <button 
            aria-label={note.favorite ? "Remove from favorites" : "Add to favorites"}
            onClick={(e) => handleAction(e, () => toggleFavorite(note.id, note.favorite))}
            className="p-1.5 rounded-md hover:bg-foreground/5 transition-colors"
          >
            <Heart size={14} className={note.favorite ? "text-pink-500 fill-pink-500/20" : "text-foreground/70"} />
          </button>
          {!note.trash && (
            <button 
              aria-label={note.archived ? "Unarchive" : "Archive"}
              onClick={(e) => handleAction(e, () => toggleArchive(note.id, note.archived))}
              className="p-1.5 rounded-md hover:bg-foreground/5 transition-colors"
            >
              <Archive size={14} className={note.archived ? "text-primary fill-primary/20" : "text-foreground/70"} />
            </button>
          )}
          {note.trash ? (
            <button 
              aria-label="Delete permanently"
              onClick={(e) => handleAction(e, () => deleteNote(note.id))}
              className="p-1.5 rounded-md hover:bg-red-500/10 text-foreground/70 hover:text-red-500 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          ) : (
            <button 
              aria-label="Move to trash"
              onClick={(e) => handleAction(e, () => moveToTrash(note.id))}
              className="p-1.5 rounded-md hover:bg-red-500/10 text-foreground/70 hover:text-red-500 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
      
      <p className="text-foreground/60 text-sm line-clamp-4 flex-1 whitespace-pre-wrap leading-relaxed relative z-10 break-words">
        {cleanContent || "Empty note"}
      </p>

      {/* Tags & Folder */}
      <div className="flex flex-wrap gap-1.5 mt-3 mb-2 relative z-10">
        {note.folderId && (
          <span className="px-2 py-0.5 rounded-md bg-foreground/5 text-foreground/70 text-[10px] font-semibold tracking-wide uppercase flex items-center gap-1 border border-border/50">
            <Folder size={10} /> {note.folderId}
          </span>
        )}
        {note.tags?.map((tag: string, i: number) => (
          <span key={i} className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-semibold tracking-wide uppercase border border-primary/20">
            {tag}
          </span>
        ))}
      </div>
      
      <div className="mt-auto pt-3 border-t border-border/30 flex items-center justify-between text-[11px] text-foreground/40 font-medium uppercase tracking-wider relative z-10">
        <div className="flex items-center gap-1.5">
          <Clock size={12} />
          <span>{formatDistanceToNow(note.updatedAt)}</span>
        </div>
        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <span>{readingTime} min read</span>
        </div>
      </div>
    </motion.div>
  );
});

NoteCard.displayName = 'NoteCard';
