import React from 'react';
import { X, Sparkles, CheckSquare, Lightbulb, RefreshCw } from 'lucide-react';
import useNotesStore from '../../store/notesStore';

export default function AIPanel({ note, onClose }) {
  const { generateAI, aiLoading, error } = useNotesStore();

  const handleGenerate = () => generateAI(note.id);

  return (
    <div style={styles.panel} className="fade-in">
      <div style={styles.header}>
        <div style={styles.headerTitle}>
          <Sparkles size={16} color="var(--accent)" />
          <span>AI Insights</span>
        </div>
        <button className="btn-ghost" style={{ padding: '4px' }} onClick={onClose}>
          <X size={16} />
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {!note.ai_summary && !aiLoading && (
        <div style={styles.emptyState}>
          <Sparkles size={32} color="var(--accent)" style={{ opacity: 0.5 }} />
          <p style={{ color: 'var(--text-3)', fontSize: '13px', textAlign: 'center', marginTop: '12px' }}>
            Generate AI insights for this note — summary, action items, and a suggested title.
          </p>
          <button className="btn-primary" style={{ marginTop: '16px', width: '100%' }} onClick={handleGenerate}>
            <Sparkles size={14} /> Generate Insights
          </button>
        </div>
      )}

      {aiLoading && (
        <div style={styles.loading}>
          <span className="loading-spinner" />
          <p style={{ color: 'var(--text-3)', fontSize: '13px' }}>Analyzing your note...</p>
        </div>
      )}

      {note.ai_summary && !aiLoading && (
        <div style={styles.content}>
          {/* Summary */}
          <div style={styles.section}>
            <div style={styles.sectionHeader}>
              <Lightbulb size={14} color="var(--yellow)" />
              <span style={styles.sectionTitle}>Summary</span>
            </div>
            <p style={styles.summaryText}>{note.ai_summary}</p>
          </div>

          {/* Suggested Title */}
          {note.ai_suggested_title && note.ai_suggested_title !== note.title && (
            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <Sparkles size={14} color="var(--accent)" />
                <span style={styles.sectionTitle}>Suggested Title</span>
              </div>
              <div style={styles.suggestionBox}>
                <p style={{ fontSize: '13px', color: 'var(--text-2)' }}>{note.ai_suggested_title}</p>
                <button
                  className="btn-ghost"
                  style={{ fontSize: '12px', padding: '4px 10px' }}
                  onClick={() => {
                    const { updateNote } = useNotesStore.getState();
                    updateNote(note.id, { title: note.ai_suggested_title });
                  }}
                >Apply</button>
              </div>
            </div>
          )}

          {/* Action Items */}
          {note.ai_action_items?.length > 0 && (
            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <CheckSquare size={14} color="var(--green)" />
                <span style={styles.sectionTitle}>Action Items</span>
              </div>
              <ul style={styles.actionList}>
                {note.ai_action_items.map((item, i) => (
                  <li key={i} style={styles.actionItem}>
                    <span style={styles.actionDot} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            className="btn-ghost"
            style={{ width: '100%', justifyContent: 'center', display: 'flex', gap: '6px', marginTop: '8px' }}
            onClick={handleGenerate}
          >
            <RefreshCw size={13} /> Regenerate
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  panel: {
    width: '300px', minWidth: '300px', background: 'var(--bg-2)',
    borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
    overflow: 'hidden'
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 16px', borderBottom: '1px solid var(--border)'
  },
  headerTitle: { display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '14px' },
  emptyState: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' },
  loading: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px' },
  error: {
    margin: '12px', background: 'rgba(255,95,95,0.1)', border: '1px solid rgba(255,95,95,0.3)',
    color: 'var(--red)', borderRadius: '8px', padding: '10px', fontSize: '12px'
  },
  content: { flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' },
  section: { display: 'flex', flexDirection: 'column', gap: '8px' },
  sectionHeader: { display: 'flex', alignItems: 'center', gap: '6px' },
  sectionTitle: { fontSize: '12px', fontWeight: '600', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  summaryText: { fontSize: '13px', color: 'var(--text-2)', lineHeight: '1.6', background: 'var(--bg-3)', borderRadius: '8px', padding: '12px' },
  suggestionBox: {
    background: 'var(--accent-glow)', border: '1px solid rgba(108,99,255,0.2)',
    borderRadius: '8px', padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px'
  },
  actionList: { listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' },
  actionItem: {
    display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px',
    color: 'var(--text-2)', lineHeight: '1.5'
  },
  actionDot: { width: '6px', height: '6px', borderRadius: '50%', background: 'var(--green)', flexShrink: 0, marginTop: '5px' }
};
