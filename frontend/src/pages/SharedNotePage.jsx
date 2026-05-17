import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Sparkles, Tag, Clock, CheckSquare, Lock } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export default function SharedNotePage() {
  const { shareId } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`${API_URL}/shared/${shareId}`)
      .then(r => { setNote(r.data.note); setLoading(false); })
      .catch(err => {
        setError(err.response?.data?.error || 'Note not found');
        setLoading(false);
      });
  }, [shareId]);

  if (loading) return (
    <div style={styles.center}>
      <span className="loading-spinner" style={{ width: '28px', height: '28px' }} />
    </div>
  );

  if (error) return (
    <div style={styles.center}>
      <Lock size={40} color="var(--text-3)" />
      <h2 style={{ marginTop: '16px', color: 'var(--text-2)' }}>Note not available</h2>
      <p style={{ color: 'var(--text-3)', marginTop: '8px' }}>{error}</p>
    </div>
  );

  return (
    <div style={styles.root}>
      <div style={styles.bg} />
      <div style={styles.container}>
        {/* Brand */}
        <div style={styles.brand}>
          <div style={styles.brandIcon}>P</div>
          <span style={styles.brandText}>Shared via Peblo Notes</span>
        </div>

        {/* Note */}
        <article style={styles.article} className="fade-in">
          <header style={styles.articleHeader}>
            {note.category && <span style={styles.category}>{note.category}</span>}
            <h1 style={styles.title}>{note.title}</h1>
            <div style={styles.meta}>
              <span style={styles.author}>by {note.author_name}</span>
              <span style={styles.sep}>·</span>
              <Clock size={12} />
              <span>{new Date(note.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            {note.tags?.length > 0 && (
              <div style={styles.tags}>
                {note.tags.map(tag => (
                  <span key={tag} className="tag">#{tag}</span>
                ))}
              </div>
            )}
          </header>

          {/* Content */}
          <div style={styles.content}>
            {note.content ? (
              <pre style={styles.noteContent}>{note.content}</pre>
            ) : (
              <p style={{ color: 'var(--text-3)' }}>This note has no content.</p>
            )}
          </div>

          {/* AI Summary */}
          {note.ai_summary && (
            <div style={styles.aiSection}>
              <div style={styles.aiHeader}>
                <Sparkles size={14} color="var(--accent)" />
                <span style={styles.aiTitle}>AI Summary</span>
              </div>
              <p style={styles.aiSummary}>{note.ai_summary}</p>

              {note.ai_action_items?.length > 0 && (
                <div style={{ marginTop: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                    <CheckSquare size={13} color="var(--green)" />
                    <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Action Items</span>
                  </div>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {note.ai_action_items.map((item, i) => (
                      <li key={i} style={{ display: 'flex', gap: '8px', fontSize: '13px', color: 'var(--text-2)' }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--green)', flexShrink: 0, marginTop: '6px' }} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </article>

        <div style={styles.footer}>
          <p style={{ color: 'var(--text-3)', fontSize: '13px' }}>
            Create your own AI-powered notes at{' '}
            <a href="/" style={{ color: 'var(--accent)' }}>Peblo Notes</a>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  root: { minHeight: '100vh', background: 'var(--bg)', overflowY: 'auto' },
  bg: { position: 'fixed', inset: 0, background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(108,99,255,0.1) 0%, transparent 60%)', pointerEvents: 'none' },
  center: { height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  container: { maxWidth: '720px', margin: '0 auto', padding: '40px 20px', position: 'relative', zIndex: 1 },
  brand: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '32px' },
  brandIcon: {
    width: '28px', height: '28px', background: 'var(--accent)', borderRadius: '7px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '14px', color: 'white'
  },
  brandText: { fontSize: '13px', color: 'var(--text-3)', fontWeight: '500' },
  article: { background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' },
  articleHeader: { padding: '32px 32px 24px', borderBottom: '1px solid var(--border)' },
  category: {
    display: 'inline-block', background: 'var(--accent-glow)', color: 'var(--accent-2)',
    border: '1px solid rgba(108,99,255,0.2)', borderRadius: '100px', padding: '3px 12px',
    fontSize: '12px', fontWeight: '600', marginBottom: '12px'
  },
  title: { fontSize: '28px', fontWeight: '700', lineHeight: '1.3', marginBottom: '12px' },
  meta: { display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-3)', fontSize: '13px', marginBottom: '12px' },
  author: { fontWeight: '500', color: 'var(--text-2)' },
  sep: { color: 'var(--border-light)' },
  tags: { display: 'flex', flexWrap: 'wrap', gap: '6px' },
  content: { padding: '28px 32px' },
  noteContent: {
    fontFamily: 'Sora, sans-serif', fontSize: '15px', lineHeight: '1.8',
    color: 'var(--text-2)', whiteSpace: 'pre-wrap', wordBreak: 'break-word'
  },
  aiSection: {
    margin: '0 32px 28px', background: 'var(--bg-3)', border: '1px solid var(--border)',
    borderRadius: '10px', padding: '16px'
  },
  aiHeader: { display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' },
  aiTitle: { fontSize: '12px', fontWeight: '600', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  aiSummary: { fontSize: '13px', color: 'var(--text-2)', lineHeight: '1.6' },
  footer: { marginTop: '24px', textAlign: 'center' }
};
