import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Sparkles, Share2, Archive, Trash2, Tag, Save } from 'lucide-react';
import useNotesStore from '../../store/notesStore';
import TagInput from './TagInput';

export default function NoteEditor({ note, onAIClick, onShareClick }) {
  const { updateNote, saving } = useNotesStore();
  const [title, setTitle] = useState(note.title || '');
  const [content, setContent] = useState(note.content || '');
  const [category, setCategory] = useState(note.category || 'General');
  const [tags, setTags] = useState(note.tags || []);
  const [saved, setSaved] = useState(false);
  const autoSaveTimer = useRef(null);

  useEffect(() => {
    setTitle(note.title || '');
    setContent(note.content || '');
    setCategory(note.category || 'General');
    setTags(note.tags || []);
  }, [note.id]);

  const save = useCallback(async (t, c, cat, tgs) => {
    await updateNote(note.id, { title: t, content: c, category: cat, tags: tgs });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [note.id, updateNote]);

  const scheduleAutoSave = (t, c, cat, tgs) => {
    clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => save(t, c, cat, tgs), 1200);
  };

  const handleTitle = (e) => {
    setTitle(e.target.value);
    scheduleAutoSave(e.target.value, content, category, tags);
  };

  const handleContent = (e) => {
    setContent(e.target.value);
    scheduleAutoSave(title, e.target.value, category, tags);
  };

  const handleCategory = (e) => {
    setCategory(e.target.value);
    scheduleAutoSave(title, content, e.target.value, tags);
  };

  const handleTags = (newTags) => {
    setTags(newTags);
    scheduleAutoSave(title, content, category, newTags);
  };

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const charCount = content.length;

  return (
    <div style={styles.root}>
      {/* Toolbar */}
      <div style={styles.toolbar}>
        <div style={styles.toolbarLeft}>
          <select value={category} onChange={handleCategory} style={styles.categorySelect}>
            {['General', 'Work', 'Personal', 'Ideas', 'Projects', 'Learning', 'Journal'].map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <TagInput tags={tags} onChange={handleTags} />
        </div>
        <div style={styles.toolbarRight}>
          {saving && <span style={styles.savingBadge}><span className="loading-spinner" style={{ width: '12px', height: '12px' }} /> Saving</span>}
          {saved && !saving && <span style={styles.savedBadge}>✓ Saved</span>}
          <button className="btn-ghost" style={styles.toolbarBtn} onClick={onAIClick} title="AI Insights">
            <Sparkles size={15} color="var(--accent)" /> AI
          </button>
          <button className="btn-ghost" style={styles.toolbarBtn} onClick={onShareClick} title="Share note">
            <Share2 size={15} />
          </button>
        </div>
      </div>

      {/* Title */}
      <div style={styles.titleWrap}>
        <input
          value={title}
          onChange={handleTitle}
          placeholder="Note title..."
          style={styles.titleInput}
        />
      </div>

      {/* Content */}
      <textarea
        value={content}
        onChange={handleContent}
        placeholder="Start writing... Markdown is supported."
        style={styles.contentArea}
        spellCheck={true}
      />

      {/* Footer */}
      <div style={styles.footer}>
        <span style={styles.meta}>{wordCount} words · {charCount} chars</span>
        {note.ai_summary && (
          <span style={styles.aiIndicator}><Sparkles size={11} /> AI analyzed</span>
        )}
        <span style={styles.meta}>{note.is_public ? '🌐 Public' : '🔒 Private'}</span>
      </div>
    </div>
  );
}

const styles = {
  root: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg)', className: 'fade-in' },
  toolbar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '10px 20px', borderBottom: '1px solid var(--border)', gap: '12px', flexWrap: 'wrap'
  },
  toolbarLeft: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' },
  toolbarRight: { display: 'flex', alignItems: 'center', gap: '8px' },
  categorySelect: { fontSize: '13px', padding: '5px 10px', width: 'auto' },
  toolbarBtn: { display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px' },
  savingBadge: { display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: 'var(--text-3)' },
  savedBadge: { fontSize: '12px', color: 'var(--green)', fontWeight: '500' },
  titleWrap: { padding: '20px 24px 8px' },
  titleInput: {
    background: 'transparent', border: 'none', fontSize: '24px', fontWeight: '700',
    color: 'var(--text)', width: '100%', outline: 'none', padding: '0',
    fontFamily: 'Sora, sans-serif', lineHeight: '1.3'
  },
  contentArea: {
    flex: 1, resize: 'none', border: 'none', background: 'transparent',
    padding: '12px 24px 24px', fontSize: '15px', lineHeight: '1.8',
    color: 'var(--text)', fontFamily: 'Sora, sans-serif', outline: 'none',
    overflowY: 'auto'
  },
  footer: {
    display: 'flex', alignItems: 'center', gap: '16px', padding: '8px 24px',
    borderTop: '1px solid var(--border)', flexWrap: 'wrap'
  },
  meta: { fontSize: '12px', color: 'var(--text-3)' },
  aiIndicator: { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--accent-2)' }
};
