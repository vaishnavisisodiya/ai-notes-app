import React, { useState, useRef } from 'react';
import { Tag, X } from 'lucide-react';

export default function TagInput({ tags = [], onChange }) {
  const [input, setInput] = useState('');
  const inputRef = useRef(null);

  const addTag = (val) => {
    const tag = val.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    if (tag && !tags.includes(tag) && tags.length < 8) {
      onChange([...tags, tag]);
    }
    setInput('');
  };

  const removeTag = (tag) => onChange(tags.filter(t => t !== tag));

  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(input); }
    if (e.key === 'Backspace' && !input && tags.length) removeTag(tags[tags.length - 1]);
  };

  return (
    <div style={styles.root} onClick={() => inputRef.current?.focus()}>
      <Tag size={13} color="var(--text-3)" />
      {tags.map(tag => (
        <span key={tag} style={styles.tag}>
          #{tag}
          <button style={styles.removeBtn} onClick={e => { e.stopPropagation(); removeTag(tag); }}>
            <X size={10} />
          </button>
        </span>
      ))}
      {tags.length < 8 && (
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          onBlur={() => input && addTag(input)}
          placeholder={tags.length === 0 ? 'Add tags...' : ''}
          style={styles.input}
        />
      )}
    </div>
  );
}

const styles = {
  root: {
    display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap',
    background: 'var(--bg-3)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', padding: '5px 10px', cursor: 'text', minWidth: '140px'
  },
  tag: {
    display: 'inline-flex', alignItems: 'center', gap: '4px',
    background: 'var(--accent-glow)', color: 'var(--accent-2)',
    border: '1px solid rgba(108,99,255,0.2)', borderRadius: '100px',
    padding: '2px 8px', fontSize: '12px', whiteSpace: 'nowrap'
  },
  removeBtn: {
    background: 'none', border: 'none', color: 'var(--accent-2)',
    cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '0'
  },
  input: {
    background: 'transparent', border: 'none', outline: 'none',
    color: 'var(--text)', fontSize: '13px', minWidth: '80px', width: 'auto', padding: '0'
  }
};
