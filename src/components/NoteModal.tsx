import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Pin, Heart, Trash2, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import type { Note } from '../context/NotesContext';
import { useNotes } from '../context/NotesContext';
import toast from 'react-hot-toast';
import { TipTapEditor } from './TipTapEditor';
import type { TipTapEditorRef } from './TipTapEditor';
import { AiAssistant } from './AiAssistant';
import type { AiRequestContext } from '../services/ai/types';

interface NoteModalProps {
  note: Note | null;
  isOpen: boolean;
  onClose: () => void;
}

type SaveStatus = 'saved' | 'saving' | 'error' | null;

export function NoteModal({ note, isOpen, onClose }: NoteModalProps) {
  const { updateNote, addNote, deleteNote, moveToTrash } = useNotes();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedText, setSelectedText] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
  const editorRef = useRef<TipTapEditorRef>(null);
  
  const [currentNoteId, setCurrentNoteId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(null);
  const [lastSavedTime, setLastSavedTime] = useState<number | null>(null);
  
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  // Ref to track latest values for the save function
  const noteDataRef = useRef({ title, content, isPinned, isFavorite, currentNoteId });
  
  useEffect(() => {
    noteDataRef.current = { title, content, isPinned, isFavorite, currentNoteId };
  }, [title, content, isPinned, isFavorite, currentNoteId]);

  useEffect(() => {
    if (isOpen) {
      setTitle(note?.title || '');
      setContent(note?.content || '');
      setIsPinned(note?.pinned || false);
      setIsFavorite(note?.favorite || false);
      setCurrentNoteId(note?.id || null);
      setSaveStatus(null);
      setLastSavedTime(note?.updatedAt || null);
      setIsAiPanelOpen(false);
    }
  }, [isOpen, note]);
  
  const saveNote = useCallback(async () => {
    const data = noteDataRef.current;
    
    // Don't save empty new notes
    if (!data.currentNoteId && !data.title.trim() && !data.content.trim()) {
      return;
    }
    
    setSaveStatus('saving');
    try {
      if (!data.currentNoteId) {
        const id = await addNote(data.title.trim(), data.content.trim(), data.isPinned, data.isFavorite);
        if (id) {
          setCurrentNoteId(id);
        }
      } else {
        await updateNote(data.currentNoteId, {
          title: data.title.trim(),
          content: data.content.trim(),
          pinned: data.isPinned,
          favorite: data.isFavorite,
          updatedAt: Date.now()
        });
      }
      setSaveStatus('saved');
      setLastSavedTime(Date.now());
    } catch (error) {
      setSaveStatus('error');
      console.error('Autosave failed:', error);
    }
  }, [addNote, updateNote]);

  // Debounced autosave
  useEffect(() => {
    if (!isOpen) return;
    
    // Clear previous timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    // Determine if anything actually changed compared to initial note state
    const hasChanged = 
      title !== (note?.title || '') || 
      content !== (note?.content || '') || 
      isPinned !== (note?.pinned || false) || 
      isFavorite !== (note?.favorite || false);

    if (hasChanged) {
      setSaveStatus('saving');
      saveTimeoutRef.current = setTimeout(() => {
        saveNote();
      }, 800);
    }

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [title, content, isPinned, isFavorite, isOpen, note, saveNote]);

  const handleClose = useCallback(async () => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    await saveNote();
    onClose();
  }, [saveNote, onClose]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
        saveNote();
        toast.success('Saved');
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose, saveNote]);

  const handleDelete = async () => {
    if (currentNoteId) {
      if (note && note.trash) {
        await deleteNote(currentNoteId); // permanent
      } else {
        await moveToTrash(currentNoteId);
      }
      onClose();
    }
  };

  const handleApplyAiContent = (aiContent: string, action: 'append' | 'replace' | 'insert_below') => {
    const formattedContent = `<p>${aiContent.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br/>')}</p>`;
    if (editorRef.current) {
      editorRef.current.insertContent(formattedContent, action);
    }
    toast.success('AI content applied');
  };

  const handleUndo = () => {
    if (editorRef.current) {
      editorRef.current.undo();
      toast.success('Undone');
    }
  };

  const getAiContext = (): Omit<AiRequestContext, 'action' | 'options'> => {
    return {
      title,
      content,
      selectedText,
      tags: note?.tags || []
    };
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-background/40 backdrop-blur-md z-40"
            onClick={handleClose}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-none">
            <motion.div
              layoutId={note ? `note-${note.id}` : 'new-note'}
              initial={note ? false : { opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className={`glass bg-glass/90 w-full max-h-[85vh] rounded-3xl shadow-2xl flex pointer-events-auto overflow-hidden border-border/60 transition-all duration-300 ${isAiPanelOpen ? 'max-w-5xl' : 'max-w-2xl'}`}
            >
              <div className="flex flex-col flex-1 min-w-0">
                {/* Header Actions */}
              <div className="flex items-center justify-between p-4 border-b border-border/30">
                <div className="flex gap-2">
                  <button 
                    onClick={() => setIsPinned(!isPinned)}
                    className={`p-2 rounded-full transition-colors hover:bg-foreground/5 ${isPinned ? 'text-primary' : 'text-foreground/40'}`}
                  >
                    <Pin size={18} className={isPinned ? 'fill-primary/20' : ''} />
                  </button>
                  <button 
                    onClick={() => setIsFavorite(!isFavorite)}
                    className={`p-2 rounded-full transition-colors hover:bg-foreground/5 ${isFavorite ? 'text-pink-500' : 'text-foreground/40'}`}
                  >
                    <Heart size={18} className={isFavorite ? 'fill-pink-500/20' : ''} />
                  </button>
                  <div className="w-px h-5 bg-border/50 self-center mx-1" />
                  <button 
                    onClick={() => setIsAiPanelOpen(!isAiPanelOpen)}
                    className={`p-2 rounded-full transition-colors hover:bg-purple-500/10 hover:text-purple-500 ${isAiPanelOpen ? 'text-purple-500 bg-purple-500/10' : 'text-foreground/40'}`}
                    title="AI Assistant"
                  >
                    <Sparkles size={18} className={isAiPanelOpen ? 'fill-purple-500/20' : ''} />
                  </button>
                  {currentNoteId && (
                    <button 
                      onClick={handleDelete}
                      className="p-2 rounded-full transition-colors hover:bg-red-500/10 text-foreground/40 hover:text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
                
                <button 
                  onClick={handleClose}
                  className="p-2 rounded-full hover:bg-foreground/5 transition-colors text-foreground/60"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Editor */}
              <div className="flex-1 overflow-y-auto p-6 sm:p-8 custom-scrollbar">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Note Title"
                  className="w-full bg-transparent text-2xl sm:text-3xl font-bold outline-none placeholder:text-foreground/30 mb-4"
                  autoFocus={!note}
                />
                
                <TipTapEditor 
                  ref={editorRef}
                  content={content} 
                  onChange={setContent} 
                  onSelectionUpdate={setSelectedText}
                />
              </div>
              
                {/* Footer */}
                <div className="p-4 border-t border-border/30 text-xs text-foreground/40 flex justify-between items-center bg-foreground/[0.02]">
                  <span>{content.replace(/<[^>]+>/g, '').length} characters</span>
                  
                  <div className="flex items-center gap-2">
                    {saveStatus === 'saving' && (
                      <span className="flex items-center gap-1"><Loader2 size={12} className="animate-spin" /> Saving...</span>
                    )}
                    {saveStatus === 'saved' && (
                      <span className="flex items-center gap-1 text-primary"><CheckCircle2 size={12} /> Saved</span>
                    )}
                    {saveStatus === 'error' && (
                      <span className="text-red-500">Failed to save</span>
                    )}
                    {!saveStatus && lastSavedTime && (
                      <span>Last edited {new Date(lastSavedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* AI Assistant Panel */}
              <AnimatePresence>
                {isAiPanelOpen && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 'auto', opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    className="overflow-hidden hidden sm:block"
                  >
                    <AiAssistant 
                      baseContext={getAiContext()}
                      onApply={handleApplyAiContent} 
                      onUndo={handleUndo}
                      onClose={() => setIsAiPanelOpen(false)} 
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Mobile AI Panel */}
          <AnimatePresence>
            {isAiPanelOpen && (
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="fixed inset-0 z-[60] sm:hidden flex flex-col bg-background/95 backdrop-blur-xl"
              >
                <AiAssistant 
                  baseContext={getAiContext()}
                  onApply={handleApplyAiContent} 
                  onUndo={handleUndo}
                  onClose={() => setIsAiPanelOpen(false)} 
                />
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
}
