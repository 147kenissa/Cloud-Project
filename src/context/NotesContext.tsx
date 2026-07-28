import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

export interface Note {
  id: string;
  title: string;
  content: string;
  favorite: boolean;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
  trash: boolean;
  archived: boolean;
  tags?: string[];
  folderId?: string;
  priority?: 'low' | 'medium' | 'high';
  colorLabel?: string;
}

interface NotesContextType {
  notes: Note[];
  loading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filteredNotes: Note[];
  addNote: (title: string, content: string, pinned?: boolean, favorite?: boolean) => Promise<string | undefined>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  toggleFavorite: (id: string, currentStatus: boolean) => Promise<void>;
  togglePin: (id: string, currentStatus: boolean) => Promise<void>;
  moveToTrash: (id: string) => Promise<void>;
  restoreNote: (id: string) => Promise<void>;
  toggleArchive: (id: string, currentStatus: boolean) => Promise<void>;
  bulkDelete: (ids: string[]) => Promise<void>;
  bulkRestore: (ids: string[]) => Promise<void>;
  bulkArchive: (ids: string[], archive: boolean) => Promise<void>;
}

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!user) {
      setNotes([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, 'users', user.uid, 'notes'),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedNotes = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          // Handle serverTimestamp which might be null initially
          createdAt: data.createdAt?.toMillis() || Date.now(),
          updatedAt: data.updatedAt?.toMillis() || Date.now(),
        } as Note;
      });
      setNotes(fetchedNotes);
      setLoading(false);
    }, (error: any) => {
      console.error("Firestore error: ", error);
      toast.error(error.message || "Failed to load notes");
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return notes;
    const lowerQuery = searchQuery.toLowerCase();
    return notes.filter(note => 
      note.title.toLowerCase().includes(lowerQuery) || 
      note.content.toLowerCase().includes(lowerQuery)
    );
  }, [notes, searchQuery]);

  const addNote = useCallback(async (title: string, content: string, pinned = false, favorite = false) => {
    if (!user) return;
    try {
      const docRef = await addDoc(collection(db, 'users', user.uid, 'notes'), {
        userId: user.uid,
        title,
        content,
        favorite,
        pinned,
        trash: false,
        archived: false,
        tags: [],
        folderId: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to create note');
    }
  }, [user]);

  const updateNote = useCallback(async (id: string, updates: Partial<Note>) => {
    if (!user) return;
    try {
      const noteRef = doc(db, 'users', user.uid, 'notes', id);
      await updateDoc(noteRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to update note');
    }
  }, [user]);

  const deleteNote = useCallback(async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'notes', id));
      toast.success('Note deleted');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to delete note');
    }
  }, [user]);

  const toggleFavorite = useCallback(async (id: string, currentStatus: boolean) => {
    await updateNote(id, { favorite: !currentStatus });
  }, [updateNote]);

  const togglePin = useCallback(async (id: string, currentStatus: boolean) => {
    await updateNote(id, { pinned: !currentStatus });
  }, [updateNote]);

  const moveToTrash = useCallback(async (id: string) => {
    await updateNote(id, { trash: true });
    toast.success('Moved to Trash');
  }, [updateNote]);

  const restoreNote = useCallback(async (id: string) => {
    await updateNote(id, { trash: false });
    toast.success('Note restored');
  }, [updateNote]);

  const toggleArchive = useCallback(async (id: string, currentStatus: boolean) => {
    await updateNote(id, { archived: !currentStatus });
    toast.success(currentStatus ? 'Unarchived' : 'Archived');
  }, [updateNote]);

  const bulkDelete = useCallback(async (ids: string[]) => {
    if (!user) return;
    try {
      await Promise.all(ids.map(id => deleteDoc(doc(db, 'users', user.uid, 'notes', id))));
      toast.success(`${ids.length} notes deleted`);
    } catch (error: any) {
      console.error(error);
      toast.error('Failed to delete some notes');
    }
  }, [user]);

  const bulkRestore = useCallback(async (ids: string[]) => {
    try {
      await Promise.all(ids.map(id => updateNote(id, { trash: false })));
      toast.success(`${ids.length} notes restored`);
    } catch (error: any) {
      console.error(error);
      toast.error('Failed to restore some notes');
    }
  }, [updateNote]);

  const bulkArchive = useCallback(async (ids: string[], archive: boolean) => {
    try {
      await Promise.all(ids.map(id => updateNote(id, { archived: archive })));
      toast.success(`${ids.length} notes ${archive ? 'archived' : 'unarchived'}`);
    } catch (error: any) {
      console.error(error);
      toast.error(`Failed to ${archive ? 'archive' : 'unarchive'} notes`);
    }
  }, [updateNote]);

  return (
    <NotesContext.Provider value={{
      notes,
      loading,
      searchQuery,
      setSearchQuery,
      filteredNotes,
      addNote,
      updateNote,
      deleteNote,
      toggleFavorite,
      togglePin,
      moveToTrash,
      restoreNote,
      toggleArchive,
      bulkDelete,
      bulkRestore,
      bulkArchive
    }}>
      {children}
    </NotesContext.Provider>
  );
}

export const useNotes = () => {
  const context = useContext(NotesContext);
  if (context === undefined) {
    throw new Error('useNotes must be used within a NotesProvider');
  }
  return context;
};
