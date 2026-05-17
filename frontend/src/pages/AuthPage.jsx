import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { login, signup, loading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    let result;
    if (mode === 'login') {
      result = await login(form.email, form.password);
    } else {
      result = await signup(form.name, form.email, form.password);
    }
    if (result.success) navigate('/');
  };

  return (
    <div style={styles.container}>
      <div style={styles.bg} />
      <div style={styles.card} className="fade-in">
        <div style={styles.logo}>
          <div style={styles.logoIcon}>P</div>
          <span style={styles.logoText}>Peblo Notes</span>
        </div>
        <h1 style={styles.heading}>{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
        <p style={styles.sub}>{mode === 'login' ? 'Sign in to your workspace' : 'Start your AI-powered notes journey'}</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          {mode === 'signup' && (
            <div style={styles.field}>
              <label style={styles.label}>Full Name</label>
              <input
                type="text" placeholder="John Doe" required
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>
          )}
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              type="email" placeholder="you@example.com" required
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              type="password" placeholder="••••••••" required minLength={6}
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '12px' }} disabled={loading}>
            {loading ? <span className="loading-spinner" /> : (mode === 'login' ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <p style={styles.toggle}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); clearError(); }}
            style={styles.toggleBtn}
          >
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '20px', position: 'relative', overflow: 'hidden'
  },
  bg: {
    position: 'fixed', inset: 0,
    background: 'radial-gradient(ellipse 80% 60% at 50% -20%, rgba(108,99,255,0.15) 0%, transparent 60%)',
    pointerEvents: 'none'
  },
  card: {
    width: '100%', maxWidth: '420px', background: 'var(--bg-2)',
    border: '1px solid var(--border)', borderRadius: '16px', padding: '40px',
    position: 'relative', zIndex: 1
  },
  logo: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '32px' },
  logoIcon: {
    width: '36px', height: '36px', background: 'var(--accent)', borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: '700', fontSize: '18px', color: 'white'
  },
  logoText: { fontSize: '18px', fontWeight: '700', color: 'var(--text)' },
  heading: { fontSize: '24px', fontWeight: '700', marginBottom: '6px' },
  sub: { color: 'var(--text-3)', marginBottom: '28px' },
  error: {
    background: 'rgba(255,95,95,0.1)', border: '1px solid rgba(255,95,95,0.3)',
    color: 'var(--red)', borderRadius: '8px', padding: '10px 14px', marginBottom: '16px', fontSize: '13px'
  },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '500', color: 'var(--text-2)' },
  toggle: { textAlign: 'center', marginTop: '24px', color: 'var(--text-3)', fontSize: '13px' },
  toggleBtn: {
    background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer',
    fontWeight: '600', fontFamily: 'inherit', fontSize: '13px'
  }
};
