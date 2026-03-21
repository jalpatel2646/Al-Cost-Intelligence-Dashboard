/**
 * AuthPage
 * Login / Register form with demo access shortcut.
 */

import { useState } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { C, cardGlowStyle, inputStyle, btnFillStyle, btnStyle, labelStyle } from '../utils/tokens.js';

export function AuthPage() {
  const { login, register, demoLogin, loading, error, setError } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const set = (k) => (e) => {
    setError('');
    setForm(p => ({ ...p, [k]: e.target.value }));
  };

  const submit = async () => {
    if (mode === 'login') {
      await login(form.email, form.password);
    } else {
      await register(form.name, form.email, form.password);
    }
  };

  return (
    <div style={{
      minHeight:       '100vh',
      background:      C.bg,
      display:         'flex',
      alignItems:      'center',
      justifyContent:  'center',
      fontFamily:      "'JetBrains Mono', monospace",
      padding:         '24px',
      position:        'relative',
      overflow:        'hidden',
    }}>
      {/* Grid background */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.04,
        backgroundImage: `linear-gradient(${C.accent} 1px, transparent 1px), linear-gradient(90deg, ${C.accent} 1px, transparent 1px)`,
        backgroundSize: '40px 40px',
        pointerEvents: 'none',
      }} />

      <div style={{ ...cardGlowStyle, width: '100%', maxWidth: 420, animation: 'fadeIn 0.5s ease', position: 'relative' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 36, fontWeight: 800, color: C.accent, letterSpacing: '4px', lineHeight: 1 }}>CIQ</div>
          <div style={{ fontSize: 10, color: C.textMuted, letterSpacing: '4px', marginTop: 6 }}>AI COST INTELLIGENCE</div>
          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'center', gap: 6 }}>
            {['📊', '🤖', '🚨', '⚡'].map((e, i) => (
              <span key={i} style={{ fontSize: 14, opacity: 0.6 }}>{e}</span>
            ))}
          </div>
        </div>

        {/* Mode toggle */}
        <div style={{ display: 'flex', marginBottom: 28, background: '#070b12', borderRadius: 10, padding: 4 }}>
          {['login', 'register'].map(m => (
            <button key={m} onClick={() => setMode(m)} style={{
              flex: 1, padding: '9px 0', border: 'none', borderRadius: 8,
              background: mode === m ? C.accent : 'transparent',
              color: mode === m ? C.bg : C.textMuted,
              fontFamily: 'inherit', fontSize: 11, fontWeight: 700,
              letterSpacing: '1.5px', transition: 'all 0.2s', textTransform: 'uppercase',
            }}>
              {m === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        {/* Fields */}
        {mode === 'register' && (
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Full Name</label>
            <input
              style={inputStyle}
              placeholder="Your name"
              value={form.name}
              onChange={set('name')}
              onKeyDown={e => e.key === 'Enter' && submit()}
            />
          </div>
        )}

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Email Address</label>
          <input
            style={inputStyle}
            type="email"
            placeholder="you@company.com"
            value={form.email}
            onChange={set('email')}
            onKeyDown={e => e.key === 'Enter' && submit()}
          />
        </div>

        <div style={{ marginBottom: 28 }}>
          <label style={labelStyle}>Password {mode === 'register' && <span style={{ opacity: 0.5 }}>(min 6 chars)</span>}</label>
          <input
            style={inputStyle}
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={set('password')}
            onKeyDown={e => e.key === 'Enter' && submit()}
          />
        </div>

        {error && (
          <div style={{ color: '#ff4757', fontSize: 12, marginBottom: 16, textAlign: 'center', padding: '8px', background: '#ff475712', borderRadius: 6, border: '1px solid #ff475733' }}>
            ⚠️ {error}
          </div>
        )}

        <button
          onClick={submit}
          disabled={loading}
          style={{ ...btnFillStyle, width: '100%', padding: '13px', fontSize: 13, letterSpacing: '1px' }}
        >
          {loading ? 'Authenticating…' : mode === 'login' ? 'SIGN IN →' : 'CREATE ACCOUNT →'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
          <div style={{ flex: 1, height: 1, background: C.border }} />
          <span style={{ fontSize: 10, color: C.textDim }}>OR</span>
          <div style={{ flex: 1, height: 1, background: C.border }} />
        </div>

        <button
          onClick={demoLogin}
          style={{ ...btnStyle, width: '100%', padding: '11px', fontSize: 12, textAlign: 'center' }}
        >
          ⚡ Quick Demo Access (No Sign-up)
        </button>

        <div style={{ marginTop: 20, padding: '12px', background: C.accentDim, borderRadius: 8, fontSize: 10, color: C.textMuted, lineHeight: 1.8 }}>
          <div style={{ color: C.accent, fontWeight: 700, marginBottom: 4 }}>FEATURES INCLUDED</div>
          Real-time monitoring · AI cost detection · Multi-agent pipeline ·
          Autonomous AUTO-FIX · Report export · Alert management
        </div>
      </div>
    </div>
  );
}
