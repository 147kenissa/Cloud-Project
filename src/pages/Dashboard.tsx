import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNotes } from '../context/NotesContext';
import { Sidebar } from '../components/Sidebar';
import { NoteModal } from '../components/NoteModal';
import { TopBar } from '../components/TopBar';
import { useDebounce } from '../hooks/useDebounce';
import type { Note } from '../context/NotesContext';
import { DashboardGrid } from '../components/DashboardGrid';
import { CommandPalette } from '../components/CommandPalette';
import { BottomNav } from '../components/BottomNav';
import { EmptyState } from '../components/EmptyState';
import { FileText, Heart, Pin, Trash2, Archive, Search, RefreshCw, AlertCircle } from 'lucide-react';
const Analytics = React.lazy(() => import('./Analytics').then(m => ({ default: m.Analytics })));
const Settings = React.lazy(() => import('./Settings').then(m => ({ default: m.Settings })));

export function Dashboard() {
  const { notes, loading, moveToTrash, bulkDelete, bulkRestore } = useNotes();
  
  const [filter, setFilter] = useState<string>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);
  
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [hoveredNoteId, setHoveredNoteId] = useState<string | null>(null);

  const handleOpenModal = React.useCallback((note?: Note) => {
    setSelectedNote(note || null);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = React.useCallback(() => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedNote(null), 200); // clear after animation
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if inside an input or textarea
      const tag = document.activeElement?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleOpenModal();
      } else if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        document.getElementById('search-input')?.focus();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && !isInput && !isModalOpen && !isCommandPaletteOpen) {
        if (hoveredNoteId) {
          moveToTrash(hoveredNoteId);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hoveredNoteId, isModalOpen, isCommandPaletteOpen, moveToTrash, handleOpenModal]);

  const filteredNotes = useMemo(() => {
    let result = notes;
    
    // Search
    if (debouncedSearch) {
      const lowerQuery = debouncedSearch.toLowerCase();
      result = result.filter(n => 
        n.title.toLowerCase().includes(lowerQuery) || 
        n.content.toLowerCase().includes(lowerQuery) ||
        (n.tags && n.tags.some(tag => tag.toLowerCase().includes(lowerQuery))) ||
        (n.folderId && n.folderId.toLowerCase().includes(lowerQuery))
      );
    }

    // Filter by type
    if (filter === 'pinned') result = result.filter(n => n.pinned && !n.trash && !n.archived);
    else if (filter === 'favorites') result = result.filter(n => n.favorite && !n.trash && !n.archived);
    else if (filter === 'trash') result = result.filter(n => n.trash);
    else if (filter === 'archive') result = result.filter(n => n.archived && !n.trash);
    else result = result.filter(n => !n.trash && !n.archived);
    
    return result.sort((a, b) => b.updatedAt - a.updatedAt);
  }, [notes, filter, debouncedSearch]);

  const pinnedNotes = useMemo(() => filteredNotes.filter(n => n.pinned), [filteredNotes]);
  const favoriteNotes = useMemo(() => filteredNotes.filter(n => n.favorite && !n.pinned), [filteredNotes]);
  const recentNotes = useMemo(() => filteredNotes.filter(n => !n.pinned && !n.favorite), [filteredNotes]);

  // Premium Overview Stats
  const stats = useMemo(() => {
    const total = notes.filter(n => !n.trash && !n.archived).length;
    const pinned = notes.filter(n => n.pinned && !n.trash && !n.archived).length;
    const favorites = notes.filter(n => n.favorite && !n.trash && !n.archived).length;
    const archived = notes.filter(n => n.archived && !n.trash).length;
    const trash = notes.filter(n => n.trash).length;
    const updatedThisWeek = notes.filter(n => !n.trash && !n.archived && (Date.now() - n.updatedAt < 7 * 24 * 60 * 60 * 1000)).length;
    
    // Estimate storage (JSON stringify size in KB)
    const storageBytes = new Blob([JSON.stringify(notes)]).size;
    const storageKb = (storageBytes / 1024).toFixed(1);
    
    return { total, pinned, favorites, archived, trash, updatedThisWeek, storageKb };
  }, [notes]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  }, []);

  const { user } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center aurora-bg">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden aurora-bg">
      <Sidebar 
        currentFilter={filter} 
        setFilter={setFilter} 
        onNewNote={() => handleOpenModal()} 
      />

      <main className="flex-1 flex flex-col h-screen relative">
        {/* Top Bar */}
        <TopBar 
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onNewNote={handleOpenModal}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        />

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto px-6 md:px-10 pb-24 custom-scrollbar">
          <div className="max-w-7xl mx-auto py-8">
            {filter === 'dashboard' ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {/* Greeting */}
                <div className="mb-10">
                  <h1 className="text-4xl font-bold tracking-tight mb-2">
                    {greeting}, {user?.displayName?.split(' ')[0] || 'User'}
                  </h1>
                  <p className="text-foreground/60 text-lg">
                    You have <strong className="text-primary">{stats.updatedThisWeek}</strong> notes updated this week.
                  </p>
                </div>

                {/* Bento Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 mb-12">
                  <div className="bento-card p-5 sm:p-6 col-span-2 lg:col-span-3 bg-gradient-to-br from-primary/10 to-transparent hover:shadow-xl transition-shadow cursor-pointer" onClick={() => setFilter('all')}>
                    <h3 className="font-semibold text-lg mb-2 opacity-80">Total Notes</h3>
                    <div className="text-4xl sm:text-5xl font-bold text-primary">{stats.total}</div>
                  </div>
                  <div className="bento-card p-5 sm:p-6 col-span-2 lg:col-span-3 bg-gradient-to-br from-purple-500/10 to-transparent flex flex-col justify-between">
                    <h3 className="font-semibold text-lg mb-2 opacity-80">Storage Used</h3>
                    <div className="text-4xl sm:text-5xl font-bold text-purple-500">{stats.storageKb} <span className="text-xl">KB</span></div>
                  </div>
                  <div className="bento-card p-4 sm:p-5 bg-gradient-to-br from-pink-500/10 to-transparent hover:shadow-xl transition-shadow cursor-pointer" onClick={() => setFilter('favorites')}>
                    <h3 className="font-medium text-sm mb-1 opacity-80">Favorites</h3>
                    <div className="text-3xl font-bold text-pink-500">{stats.favorites}</div>
                  </div>
                  <div className="bento-card p-4 sm:p-5 bg-gradient-to-br from-blue-500/10 to-transparent hover:shadow-xl transition-shadow cursor-pointer" onClick={() => setFilter('pinned')}>
                    <h3 className="font-medium text-sm mb-1 opacity-80">Pinned</h3>
                    <div className="text-3xl font-bold text-blue-500">{stats.pinned}</div>
                  </div>
                  <div className="bento-card p-4 sm:p-5 bg-gradient-to-br from-amber-500/10 to-transparent hover:shadow-xl transition-shadow cursor-pointer" onClick={() => setFilter('archive')}>
                    <h3 className="font-medium text-sm mb-1 opacity-80">Archived</h3>
                    <div className="text-3xl font-bold text-amber-500">{stats.archived}</div>
                  </div>
                  <div className="bento-card p-4 sm:p-5 bg-gradient-to-br from-red-500/10 to-transparent hover:shadow-xl transition-shadow cursor-pointer" onClick={() => setFilter('trash')}>
                    <h3 className="font-medium text-sm mb-1 opacity-80">Trash</h3>
                    <div className="text-3xl font-bold text-red-500">{stats.trash}</div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight mb-6">Recent Activity</h2>
                  {recentNotes.length > 0 ? (
                    <DashboardGrid notes={recentNotes.slice(0, 8)} onOpen={handleOpenModal} onHover={setHoveredNoteId} />
                  ) : (
                    <p className="text-foreground/50">No recent activity.</p>
                  )}
                </div>
              </motion.div>
            ) : filter === 'analytics' ? (
              <React.Suspense fallback={<div className="flex justify-center p-20"><div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" /></div>}>
                <Analytics />
              </React.Suspense>
            ) : filter === 'settings' ? (
              <React.Suspense fallback={<div className="flex justify-center p-20"><div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" /></div>}>
                <Settings />
              </React.Suspense>
            ) : (
              <>
                <div className="flex items-center justify-between mb-8">
                  <motion.h1 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl font-bold capitalize tracking-tight"
                  >
                    {filter === 'all' ? 'All Notes' : filter}
                  </motion.h1>
                  
                  {/* Bulk Actions for Trash and Archive */}
                  {(filter === 'trash' || filter === 'archive') && filteredNotes.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="flex gap-2"
                    >
                      <button
                        onClick={() => bulkRestore(filteredNotes.map(n => n.id))}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-primary/10 text-primary hover:bg-primary/20 rounded-lg transition-colors"
                      >
                        <RefreshCw size={14} /> Restore All
                      </button>
                      {filter === 'trash' && (
                        <button
                          onClick={() => {
                            if (confirm('Are you sure you want to permanently delete all items in the trash? This cannot be undone.')) {
                              bulkDelete(filteredNotes.map(n => n.id));
                            }
                          }}
                          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-lg transition-colors"
                        >
                          <AlertCircle size={14} /> Empty Trash
                        </button>
                      )}
                    </motion.div>
                  )}
                </div>

                {filteredNotes.length === 0 ? (
                  <EmptyState 
                    icon={
                      searchQuery ? Search :
                      filter === 'trash' ? Trash2 :
                      filter === 'archive' ? Archive :
                      filter === 'favorites' ? Heart :
                      filter === 'pinned' ? Pin : FileText
                    }
                    title={
                      searchQuery ? 'No results found' :
                      filter === 'trash' ? 'Trash is empty' :
                      filter === 'archive' ? 'No archived notes' :
                      filter === 'favorites' ? 'No favorites yet' :
                      filter === 'pinned' ? 'No pinned notes' : 'No notes found'
                    }
                    description={
                      searchQuery ? `We couldn't find anything matching "${searchQuery}".` :
                      filter === 'trash' ? 'Items you delete will appear here.' :
                      filter === 'archive' ? 'Archived notes are kept safely out of the way.' :
                      filter === 'favorites' ? 'Star your most important notes to keep them handy.' :
                      filter === 'pinned' ? 'Pin notes to keep them at the top of your dashboard.' : 'Create a new note to get started.'
                    }
                    actionLabel={searchQuery || filter === 'trash' || filter === 'archive' ? undefined : "Create New Note"}
                    onAction={handleOpenModal}
                    color={
                      searchQuery ? 'default' :
                      filter === 'trash' ? 'red' :
                      filter === 'archive' ? 'default' :
                      filter === 'favorites' ? 'pink' :
                      filter === 'pinned' ? 'primary' : 'primary'
                    }
                  />
                ) : (
                  filter === 'all' && !debouncedSearch ? (
                    <div className="space-y-10">
                      {pinnedNotes.length > 0 && (
                        <DashboardGrid title="Pinned" notes={pinnedNotes} onOpen={handleOpenModal} onHover={setHoveredNoteId} />
                      )}
                      {favoriteNotes.length > 0 && (
                        <DashboardGrid title="Favorites" notes={favoriteNotes} onOpen={handleOpenModal} onHover={setHoveredNoteId} />
                      )}
                      {recentNotes.length > 0 && (
                        <DashboardGrid title="Recent Notes" notes={recentNotes} onOpen={handleOpenModal} onHover={setHoveredNoteId} />
                      )}
                    </div>
                  ) : (
                    <DashboardGrid notes={filteredNotes} onOpen={handleOpenModal} onHover={setHoveredNoteId} />
                  )
                )}
              </>
            )}
          </div>
        </div>

        {/* Modal */}
        <NoteModal 
          isOpen={isModalOpen} 
          onClose={handleCloseModal} 
          note={selectedNote} 
        />
        {/* Command Palette */}
        <CommandPalette 
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
          onSelectCommand={(cmd) => {
            setIsCommandPaletteOpen(false);
            if (cmd === 'new-note') handleOpenModal();
            else if (cmd === 'search-notes') document.getElementById('search-input')?.focus();
            else if (cmd === 'open-trash') setFilter('trash');
            else if (cmd === 'open-settings') setFilter('settings');
          }}
        />

        <BottomNav 
          currentFilter={filter}
          setFilter={setFilter}
          onNewNote={handleOpenModal}
        />
      </main>
    </div>
  );
}
