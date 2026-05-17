import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Archive, Tag, LayoutDashboard, LogOut,
  Sparkles, Share2, Trash2, MoreVertical, ChevronDown,
  FileText, Clock, Star, Menu, X
} from 'lucide-react';
import useNotesStore from '../store/notesStore';
import useAuthStore from '../store/authStore';
import NoteEditor from '../components/notes/NoteEditor';
import AIPanel from '../components/notes/AIPanel';
import TagInput from '../components/notes/TagInput';

export default function WorkspacePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const {
    notes, activeNote, loading, filters,
    fetchNotes, createNote, updateNote, deleteNote,
    setActiveNote, setFilters
  } = useNotesStore();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [shareMsg, setShareMsg] = useState('');
  const [menuOpen, setMenuOpen] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const searchDebounce = useRef(null);

  useEffect(() => { fetchNotes(); }, []);

  const handleSearch = (val) => {
    clearTimeout(searchDebounce.current);
    searchDebounce.current = setTimeout(() => {
      setFilters({ search: val });
      fetchNotes({ search: val });
    }, 300);
  };

  const handleNewNote = async () => {
    const note = await createNote({ title: 'Untitled Note', content: '', tags: [], category: 'General' });
    if (note) setActiveNote(note);
  };

  const handleFilterChange = (key, val) => {
    const updated = { [key]: val };
    setFilters(updated);
    fetchNotes(updated);
  };

  const handleShare = async (noteId) => {
    const { shareNote } = useNotesStore.getState(); // zustand getState() is safe outside render
    const data = await shareNote(noteId);
    if (data) {
      const url = `${window.location.origin}/shared/${data.share_id}`;
      await navigator.clipboard.writeText(url).catch(() => {});
      setShareMsg('Link copied!');
      setTimeout(() => setShareMsg(''), 2500);
    }
  };

  const handleArchive = async (note) => {
    await updateNote(note.id, { is_archived: !note.is_archived });
    fetchNotes();
    if (activeNote?.id === note.id) setActiveNote(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this note permanently?')) {
      await deleteNote(id);
    }
  };

  const allTags = [...new Set(notes.flatMap(n => n.tags || []))];

  return (
    <div style={styles.root}>
      {/* Sidebar */}
      <aside style={{ ...styles.sidebar, transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)' }}>
        <div style={styles.sidebarTop}>
          <div style={styles.logo}>
            <div style={styles.logoIcon}>P</div>
            <span style={styles.logoText}>Peblo Notes</span>
          </div>
          <button className="btn-ghost" style={{ padding: '6px' }} onClick={() => setSidebarOpen(false)}>
            <X size={16} />
          </button>
        </div>

        <button className="btn-primary" style={styles.newBtn} onClick={handleNewNote}>
          <Plus size={16} /> New Note
        </button>

        {/* Search */}
        <div style={styles.searchWrap}>
          <Search size={14} style={styles.searchIcon} />
          <input
            placeholder="Search notes..." style={styles.searchInput}
            onChange={e => handleSearch(e.target.value)}
          />
        </div>

        {/* Nav */}
        <nav style={styles.nav}>
          <button
            className="btn-ghost" style={{ ...styles.navItem, ...(filters.archived ? {} : styles.navItemActive) }}
            onClick={() => handleFilterChange('archived', false)}
          >
            <FileText size={15} /> All Notes
            <span style={styles.badge}>{notes.length}</span>
          </button>
          <button
            className="btn-ghost" style={{ ...styles.navItem, ...(filters.archived ? styles.navItemActive : {}) }}
            onClick={() => handleFilterChange('archived', true)}
          >
            <Archive size={15} /> Archived
          </button>
          <button
            className="btn-ghost" style={styles.navItem}
            onClick={() => navigate('/dashboard')}
          >
            <LayoutDashboard size={15} /> Dashboard
          </button>
        </nav>

        {/* Tags */}
        {allTags.length > 0 && (
          <div style={styles.tagsSection}>
            <p style={styles.sectionLabel}>TAGS</p>
            <div style={styles.tagsList}>
              <button
                style={{ ...styles.tagBtn, ...(filters.tag === '' ? styles.tagBtnActive : {}) }}
                onClick={() => handleFilterChange('tag', '')}
              >All</button>
              {allTags.map(tag => (
                <button
                  key={tag}
                  style={{ ...styles.tagBtn, ...(filters.tag === tag ? styles.tagBtnActive : {}) }}
                  onClick={() => handleFilterChange('tag', tag)}
                >#{tag}</button>
              ))}
            </div>
          </div>
        )}

        {/* User */}
        <div style={styles.userSection}>
          <div style={styles.userAvatar}>{user?.name?.[0]?.toUpperCase()}</div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <p style={{ fontWeight: '600', fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</p>
            <p style={{ fontSize: '11px', color: 'var(--text-3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</p>
          </div>
          <button className="btn-ghost" style={{ padding: '6px' }} onClick={logout} title="Sign out">
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {/* Main */}
      <div style={styles.main}>
        {/* Top bar (mobile) */}
        <div style={styles.topBar}>
          <button className="btn-ghost" style={{ padding: '6px' }} onClick={() => setSidebarOpen(true)}>
            <Menu size={18} />
          </button>
          <span style={{ fontWeight: '600' }}>Peblo Notes</span>
          <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '13px' }} onClick={handleNewNote}>
            <Plus size={14} />
          </button>
        </div>

        {/* Notes list */}
        <div style={styles.notesList}>
          <div style={styles.notesListHeader}>
            <h2 style={styles.notesListTitle}>
              {filters.archived ? 'Archived' : filters.tag ? `#${filters.tag}` : 'All Notes'}
              <span style={{ fontSize: '13px', color: 'var(--text-3)', marginLeft: '8px' }}>({notes.length})</span>
            </h2>
            <select
              style={{ ...styles.sortSelect }}
              value={filters.sort}
              onChange={e => handleFilterChange('sort', e.target.value)}
            >
              <option value="updated">Last updated</option>
              <option value="created">Date created</option>
            </select>
          </div>

          {loading ? (
            <div style={styles.emptyState}><span className="loading-spinner" /></div>
          ) : notes.length === 0 ? (
            <div style={styles.emptyState}>
              <FileText size={32} color="var(--text-3)" />
              <p style={{ color: 'var(--text-3)', marginTop: '12px' }}>No notes yet</p>
              <button className="btn-primary" style={{ marginTop: '16px' }} onClick={handleNewNote}>Create one</button>
            </div>
          ) : (
            <div style={styles.notesScroll}>
              {notes.map(note => (
                <div
                  key={note.id}
                  style={{ ...styles.noteCard, ...(activeNote?.id === note.id ? styles.noteCardActive : {}) }}
                  onClick={() => setActiveNote(note)}
                >
                  <div style={styles.noteCardHeader}>
                    <p style={styles.noteTitle}>{note.title || 'Untitled'}</p>
                    <div style={{ position: 'relative' }}>
                      <button
                        className="btn-ghost"
                        style={{ padding: '4px', opacity: menuOpen === note.id ? 1 : 0 }}
                        onClick={e => { e.stopPropagation(); setMenuOpen(menuOpen === note.id ? null : note.id); }}
                      >
                        <MoreVertical size={14} />
                      </button>
                      {menuOpen === note.id && (
                        <div style={styles.dropdown} onClick={e => e.stopPropagation()}>
                          <button style={styles.dropdownItem} onClick={() => { handleShare(note.id); setMenuOpen(null); }}>
                            <Share2 size={13} /> Share
                          </button>
                          <button style={styles.dropdownItem} onClick={() => { handleArchive(note); setMenuOpen(null); }}>
                            <Archive size={13} /> {note.is_archived ? 'Unarchive' : 'Archive'}
                          </button>
                          <button style={{ ...styles.dropdownItem, color: 'var(--red)' }} onClick={() => { handleDelete(note.id); setMenuOpen(null); }}>
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <p style={styles.notePreview}>{note.content?.replace(/[#*`]/g, '').substring(0, 80) || 'Empty note'}</p>
                  <div style={styles.noteMeta}>
                    <div style={styles.noteTags}>
                      {(note.tags || []).slice(0, 2).map(t => (
                        <span key={t} className="tag" style={{ fontSize: '11px', padding: '1px 7px' }}>#{t}</span>
                      ))}
                    </div>
                    <span style={styles.noteDate}>
                      <Clock size={11} /> {formatDate(note.updated_at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Editor */}
        <div style={styles.editor}>
          {activeNote ? (
            <>
              <NoteEditor
                note={activeNote}
                onAIClick={() => setAiPanelOpen(true)}
                onShareClick={() => handleShare(activeNote.id)}
              />
              {aiPanelOpen && (
                <AIPanel note={activeNote} onClose={() => setAiPanelOpen(false)} />
              )}
            </>
          ) : (
            <div style={styles.editorEmpty}>
              <div style={styles.emptyIllustration}>
                <Sparkles size={40} color="var(--accent)" />
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>Select or create a note</h3>
              <p style={{ color: 'var(--text-3)' }}>Your AI-powered workspace is ready</p>
              <button className="btn-primary" style={{ marginTop: '20px' }} onClick={handleNewNote}>
                <Plus size={15} /> New Note
              </button>
            </div>
          )}
        </div>
      </div>

      {shareMsg && (
        <div style={styles.toast}>{shareMsg}</div>
      )}
    </div>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  const diff = (now - d) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const styles = {
  root: { display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg)' },
  sidebar: {
    width: '260px', minWidth: '260px', background: 'var(--bg-2)',
    borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
    padding: '16px', gap: '12px', transition: 'transform 0.3s', zIndex: 10,
    position: 'relative'
  },
  sidebarTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' },
  logo: { display: 'flex', alignItems: 'center', gap: '8px' },
  logoIcon: {
    width: '30px', height: '30px', background: 'var(--accent)', borderRadius: '8px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '16px', color: 'white'
  },
  logoText: { fontSize: '16px', fontWeight: '700' },
  newBtn: { display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center', padding: '10px' },
  searchWrap: { position: 'relative' },
  searchIcon: { position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' },
  searchInput: { paddingLeft: '32px', fontSize: '13px' },
  nav: { display: 'flex', flexDirection: 'column', gap: '2px' },
  navItem: { display: 'flex', alignItems: 'center', gap: '8px', width: '100%', textAlign: 'left', padding: '8px 10px', fontSize: '13px' },
  navItemActive: { background: 'var(--bg-3)', color: 'var(--text)' },
  badge: {
    marginLeft: 'auto', background: 'var(--bg-4)', color: 'var(--text-3)',
    borderRadius: '100px', padding: '1px 7px', fontSize: '11px'
  },
  tagsSection: { borderTop: '1px solid var(--border)', paddingTop: '12px' },
  sectionLabel: { fontSize: '10px', fontWeight: '600', color: 'var(--text-3)', letterSpacing: '1px', marginBottom: '8px' },
  tagsList: { display: 'flex', flexWrap: 'wrap', gap: '6px' },
  tagBtn: {
    background: 'var(--bg-3)', color: 'var(--text-2)', border: '1px solid var(--border)',
    borderRadius: '100px', padding: '3px 10px', fontSize: '12px', cursor: 'pointer', transition: 'all 0.15s'
  },
  tagBtnActive: { background: 'var(--accent-glow)', color: 'var(--accent-2)', borderColor: 'rgba(108,99,255,0.3)' },
  userSection: {
    marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '10px',
    padding: '10px', background: 'var(--bg-3)', borderRadius: 'var(--radius-sm)'
  },
  userAvatar: {
    width: '32px', height: '32px', background: 'var(--accent)', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '14px', color: 'white', flexShrink: 0
  },
  main: { flex: 1, display: 'flex', overflow: 'hidden', flexDirection: 'column' },
  topBar: {
    display: 'none', alignItems: 'center', justifyContent: 'space-between',
    padding: '12px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-2)'
  },
  notesList: {
    width: '280px', minWidth: '280px', borderRight: '1px solid var(--border)',
    display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg)'
  },
  notesListHeader: {
    padding: '16px', borderBottom: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px'
  },
  notesListTitle: { fontSize: '14px', fontWeight: '600' },
  sortSelect: { fontSize: '12px', padding: '4px 8px', width: 'auto' },
  notesScroll: { flex: 1, overflowY: 'auto', padding: '8px' },
  emptyState: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px' },
  noteCard: {
    padding: '12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
    marginBottom: '4px', transition: 'background 0.15s', border: '1px solid transparent'
  },
  noteCardActive: { background: 'var(--bg-3)', border: '1px solid var(--border)' },
  noteCardHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' },
  noteTitle: { fontSize: '13px', fontWeight: '600', lineHeight: '1.4', flex: 1 },
  notePreview: { fontSize: '12px', color: 'var(--text-3)', lineHeight: '1.4', marginBottom: '8px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' },
  noteMeta: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  noteTags: { display: 'flex', gap: '4px', flexWrap: 'wrap' },
  noteDate: { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-3)', whiteSpace: 'nowrap' },
  dropdown: {
    position: 'absolute', right: 0, top: '100%', zIndex: 50,
    background: 'var(--bg-3)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', padding: '4px', minWidth: '140px', boxShadow: 'var(--shadow)'
  },
  dropdownItem: {
    display: 'flex', alignItems: 'center', gap: '8px', width: '100%', textAlign: 'left',
    background: 'none', border: 'none', color: 'var(--text-2)', padding: '7px 10px',
    fontSize: '13px', cursor: 'pointer', borderRadius: '6px', fontFamily: 'inherit',
    transition: 'background 0.15s'
  },
  editor: { flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' },
  editorEmpty: {
    flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', gap: '4px'
  },
  emptyIllustration: {
    width: '80px', height: '80px', background: 'var(--accent-glow)', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px'
  },
  toast: {
    position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
    background: 'var(--green)', color: 'white', padding: '10px 20px',
    borderRadius: '100px', fontSize: '13px', fontWeight: '600', zIndex: 100, boxShadow: 'var(--shadow)'
  }
};
