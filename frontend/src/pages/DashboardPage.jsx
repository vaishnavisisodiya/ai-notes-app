import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { ArrowLeft, FileText, Archive, Globe, Sparkles, TrendingUp, Tag, Clock } from 'lucide-react';
import api from '../utils/api';

const COLORS = ['#6c63ff', '#3ecf8e', '#f5c842', '#ff6b9d', '#ff5f5f', '#4ecdc4', '#a78bfa', '#fb923c'];

export default function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/insights').then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span className="loading-spinner" style={{ width: '28px', height: '28px' }} />
    </div>
  );

  if (!data) return null;

  const { stats, recentNotes, topTags, weeklyActivity, categories } = data;

  return (
    <div style={styles.root}>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <button className="btn-ghost" style={styles.backBtn} onClick={() => navigate('/')}>
            <ArrowLeft size={16} /> Back to Notes
          </button>
          <h1 style={styles.heading}>Dashboard</h1>
          <p style={styles.sub}>Your productivity at a glance</p>
        </div>

        {/* Stat Cards */}
        <div style={styles.statsGrid}>
          <StatCard icon={<FileText size={20} color="var(--accent)" />} label="Total Notes" value={stats.totalNotes} bg="var(--accent-glow)" />
          <StatCard icon={<Archive size={20} color="var(--yellow)" />} label="Archived" value={stats.archivedNotes} bg="rgba(245,200,66,0.1)" />
          <StatCard icon={<Globe size={20} color="var(--green)" />} label="Public Notes" value={stats.publicNotes} bg="rgba(62,207,142,0.1)" />
          <StatCard icon={<Sparkles size={20} color="var(--pink)" />} label="AI Requests" value={stats.aiUsed} bg="rgba(255,107,157,0.1)" />
        </div>

        <div style={styles.gridTwo}>
          {/* Weekly Activity */}
          <div className="card">
            <div style={styles.cardHeader}>
              <TrendingUp size={16} color="var(--accent)" />
              <h3 style={styles.cardTitle}>Weekly Activity</h3>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={weeklyActivity} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <XAxis dataKey="date" tickFormatter={d => d.slice(5)} tick={{ fontSize: 11, fill: 'var(--text-3)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-3)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }}
                  labelStyle={{ color: 'var(--text-2)' }}
                  cursor={{ fill: 'rgba(108,99,255,0.08)' }}
                />
                <Bar dataKey="count" fill="var(--accent)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Categories */}
          <div className="card">
            <div style={styles.cardHeader}>
              <Tag size={16} color="var(--green)" />
              <h3 style={styles.cardTitle}>Categories</h3>
            </div>
            {categories.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={categories} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={70} label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`} labelLine={false} style={{ fontSize: '11px' }}>
                    {categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p style={{ color: 'var(--text-3)', fontSize: '13px', textAlign: 'center', marginTop: '40px' }}>No data yet</p>}
          </div>
        </div>

        <div style={styles.gridTwo}>
          {/* Recent Notes */}
          <div className="card">
            <div style={styles.cardHeader}>
              <Clock size={16} color="var(--yellow)" />
              <h3 style={styles.cardTitle}>Recently Edited</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
              {recentNotes.length > 0 ? recentNotes.map(note => (
                <div key={note.id} style={styles.recentNote} onClick={() => navigate('/')}>
                  <p style={styles.recentNoteTitle}>{note.title}</p>
                  <div style={styles.recentNoteMeta}>
                    {note.tags.slice(0, 2).map(t => (
                      <span key={t} className="tag" style={{ fontSize: '11px' }}>#{t}</span>
                    ))}
                    <span style={{ fontSize: '11px', color: 'var(--text-3)', marginLeft: 'auto' }}>
                      {new Date(note.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              )) : <p style={{ color: 'var(--text-3)', fontSize: '13px' }}>No notes yet</p>}
            </div>
          </div>

          {/* Top Tags */}
          <div className="card">
            <div style={styles.cardHeader}>
              <Tag size={16} color="var(--pink)" />
              <h3 style={styles.cardTitle}>Top Tags</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
              {topTags.length > 0 ? topTags.map(({ tag, count }) => (
                <div key={tag} style={styles.tagRow}>
                  <span style={{ fontSize: '13px', color: 'var(--text-2)' }}>#{tag}</span>
                  <div style={styles.tagBarWrap}>
                    <div style={{ ...styles.tagBar, width: `${(count / topTags[0].count) * 100}%` }} />
                  </div>
                  <span style={{ fontSize: '12px', color: 'var(--text-3)', minWidth: '20px', textAlign: 'right' }}>{count}</span>
                </div>
              )) : <p style={{ color: 'var(--text-3)', fontSize: '13px' }}>No tags yet</p>}
            </div>
          </div>
        </div>

        {/* AI Stats */}
        <div className="card" style={styles.aiCard}>
          <div style={styles.cardHeader}>
            <Sparkles size={16} color="var(--accent)" />
            <h3 style={styles.cardTitle}>AI Usage</h3>
          </div>
          <div style={styles.aiStats}>
            <div style={styles.aiStat}>
              <span style={styles.aiStatValue}>{stats.aiUsed}</span>
              <span style={styles.aiStatLabel}>Total AI Requests</span>
            </div>
            <div style={styles.aiDivider} />
            <div style={styles.aiStat}>
              <span style={styles.aiStatValue}>{stats.totalTokens.toLocaleString()}</span>
              <span style={styles.aiStatLabel}>Tokens Used</span>
            </div>
            <div style={styles.aiDivider} />
            <div style={styles.aiStat}>
              <span style={styles.aiStatValue}>{stats.totalNotes > 0 ? ((stats.aiUsed / stats.totalNotes) * 100).toFixed(0) : 0}%</span>
              <span style={styles.aiStatLabel}>Notes AI-Enhanced</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, bg }) {
  return (
    <div className="card" style={{ ...styles.statCard }}>
      <div style={{ ...styles.statIcon, background: bg }}>{icon}</div>
      <div>
        <p style={styles.statValue}>{value}</p>
        <p style={styles.statLabel}>{label}</p>
      </div>
    </div>
  );
}

const styles = {
  root: { minHeight: '100vh', background: 'var(--bg)', overflowY: 'auto' },
  container: { maxWidth: '900px', margin: '0 auto', padding: '32px 20px', display: 'flex', flexDirection: 'column', gap: '20px' },
  header: { marginBottom: '8px' },
  backBtn: { display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '16px', fontSize: '13px' },
  heading: { fontSize: '28px', fontWeight: '700', marginBottom: '4px' },
  sub: { color: 'var(--text-3)' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' },
  statCard: { display: 'flex', alignItems: 'center', gap: '14px' },
  statIcon: { width: '44px', height: '44px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  statValue: { fontSize: '24px', fontWeight: '700', lineHeight: '1' },
  statLabel: { fontSize: '12px', color: 'var(--text-3)', marginTop: '4px' },
  gridTwo: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' },
  cardHeader: { display: 'flex', alignItems: 'center', gap: '8px' },
  cardTitle: { fontSize: '14px', fontWeight: '600' },
  recentNote: { padding: '10px', background: 'var(--bg-3)', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.15s' },
  recentNoteTitle: { fontSize: '13px', fontWeight: '500', marginBottom: '6px' },
  recentNoteMeta: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' },
  tagRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  tagBarWrap: { flex: 1, height: '6px', background: 'var(--bg-3)', borderRadius: '3px', overflow: 'hidden' },
  tagBar: { height: '100%', background: 'var(--accent)', borderRadius: '3px', transition: 'width 0.5s ease' },
  aiCard: {},
  aiStats: { display: 'flex', gap: '0', marginTop: '16px' },
  aiStat: { flex: 1, textAlign: 'center', padding: '12px' },
  aiStatValue: { display: 'block', fontSize: '28px', fontWeight: '700', color: 'var(--accent)' },
  aiStatLabel: { fontSize: '12px', color: 'var(--text-3)', marginTop: '4px', display: 'block' },
  aiDivider: { width: '1px', background: 'var(--border)' }
};
