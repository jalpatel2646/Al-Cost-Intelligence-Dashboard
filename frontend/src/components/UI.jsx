/**
 * Shared UI Components
 * LiveDot, SevBadge, Spinner, MetricCard, ConfidenceBar, AgentPipeline
 */

import { useState, useEffect } from 'react';
import { C, SEV, RISK_COLOR, cardStyle, tagStyle, labelStyle } from '../utils/tokens.js';

// ── Animated live indicator dot ───────────────────────────────────────────
export function LiveDot({ color = C.green }) {
  const [on, setOn] = useState(true);
  useEffect(() => { const t = setInterval(() => setOn(p => !p), 700); return () => clearInterval(t); }, []);
  return (
    <span style={{
      display:      'inline-block',
      width:        8, height: 8,
      borderRadius: '50%',
      background:   on ? color : color + '44',
      boxShadow:    on ? `0 0 8px ${color}` : 'none',
      transition:   'all 0.3s',
      marginRight:  6,
      flexShrink:   0,
    }} />
  );
}

// ── Severity badge ────────────────────────────────────────────────────────
export function SevBadge({ level }) {
  const s = SEV[level] || SEV.low;
  return <span style={tagStyle(s.color)}>{s.label}</span>;
}

// ── Risk badge ────────────────────────────────────────────────────────────
export function RiskBadge({ level }) {
  const color = RISK_COLOR[level] || C.textMuted;
  return <span style={tagStyle(color)}>{(level || 'unknown').toUpperCase()} RISK</span>;
}

// ── Loading spinner ───────────────────────────────────────────────────────
export function Spinner({ size = 20, color = C.accent }) {
  return (
    <div style={{
      width:  size, height: size,
      border: `2px solid ${color}33`,
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
      flexShrink: 0,
    }} />
  );
}

// ── Metric card ───────────────────────────────────────────────────────────
export function MetricCard({ label, value, unit = '', color, sub, trend, icon }) {
  const col = color || C.accent;
  return (
    <div style={{ ...cardStyle, flex: 1, minWidth: 150, position: 'relative', overflow: 'hidden' }}>
      {/* Subtle glow bar on left edge */}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: col, borderRadius: '12px 0 0 12px', opacity: 0.7 }} />
      <div style={{ paddingLeft: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          {icon && <span style={{ fontSize: 14 }}>{icon}</span>}
          <span style={labelStyle}>{label}</span>
        </div>
        <div style={{ fontSize: 28, fontWeight: 700, color: col, letterSpacing: '-0.5px', lineHeight: 1 }}>
          {value}
          {unit && <span style={{ fontSize: 13, fontWeight: 400, marginLeft: 3, color: C.textMuted }}>{unit}</span>}
        </div>
        {sub && <div style={{ fontSize: 11, color: C.textMuted, marginTop: 6 }}>{sub}</div>}
        {trend !== undefined && (
          <div style={{ fontSize: 11, color: trend >= 0 ? C.red : C.green, marginTop: 4, fontWeight: 600 }}>
            {trend >= 0 ? '▲' : '▼'} {Math.abs(trend).toFixed(1)}%
          </div>
        )}
      </div>
    </div>
  );
}

// ── Confidence bar ────────────────────────────────────────────────────────
export function ConfidenceBar({ value }) {
  const color = value > 80 ? C.green : value > 60 ? C.amber : C.red;
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 10, color: C.textDim, letterSpacing: '0.5px' }}>AI CONFIDENCE</span>
        <span style={{ fontSize: 10, color }}>{value.toFixed(0)}%</span>
      </div>
      <div style={{ height: 4, background: C.border, borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${value}%`,
          background: color, borderRadius: 2,
          transition: 'width 0.6s ease',
          animation: 'progressBar 0.8s ease both',
        }} />
      </div>
    </div>
  );
}

// ── Agent Pipeline visual ─────────────────────────────────────────────────
export function AgentPipeline({ activeAgent }) {
  const agents = [
    { id: 'data',      icon: '📡', name: 'Data Agent',      desc: 'Collects telemetry',  color: C.accent  },
    { id: 'analysis',  icon: '🔬', name: 'Analysis Agent',  desc: 'Detects anomalies',   color: C.purple  },
    { id: 'decision',  icon: '🧠', name: 'Decision Agent',  desc: 'Plans actions',       color: C.amber   },
    { id: 'execution', icon: '⚡', name: 'Execution Agent', desc: 'Applies fixes',       color: C.green   },
  ];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      {agents.map((a, i) => {
        const active = activeAgent === a.id;
        return (
          <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              ...cardStyle,
              padding: '14px 18px',
              border:     `1px solid ${active ? a.color : C.border}`,
              boxShadow:  active ? `0 0 18px ${a.color}44` : 'none',
              transition: 'all 0.35s',
              minWidth:   140,
              textAlign:  'center',
            }}>
              <div style={{ fontSize: 22, marginBottom: 6 }}>{a.icon}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: active ? a.color : C.text, letterSpacing: '0.5px', marginBottom: 2 }}>{a.name}</div>
              <div style={{ fontSize: 10, color: C.textMuted }}>{a.desc}</div>
              {active && (
                <div style={{ marginTop: 8, height: 2, background: C.border, borderRadius: 1, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: '40%', background: a.color, borderRadius: 1, animation: 'barSlide 1s linear infinite' }} />
                </div>
              )}
            </div>
            {i < agents.length - 1 && (
              <div style={{ fontSize: 18, color: activeAgent === agents[i + 1].id ? agents[i + 1].color : C.textDim, transition: 'color 0.35s' }}>→</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Section header ────────────────────────────────────────────────────────
export function SectionHeader({ title, subtitle, right }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
      <div>
        <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: '0.3px' }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: C.textMuted, marginTop: 4 }}>{subtitle}</div>}
      </div>
      {right && <div>{right}</div>}
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────
export function EmptyState({ icon, message }) {
  return (
    <div style={{ ...cardStyle, textAlign: 'center', padding: '48px 24px', color: C.textMuted }}>
      <div style={{ fontSize: 32, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 13 }}>{message}</div>
    </div>
  );
}

// ── Status pill ───────────────────────────────────────────────────────────
export function StatusPill({ status }) {
  const color = status === 'HEALTHY' ? C.green : status === 'WARNING' ? C.amber : C.red;
  return (
    <span style={{
      ...tagStyle(color),
      padding:    '4px 12px',
      fontSize:   '11px',
      display:    'inline-flex',
      alignItems: 'center',
      gap:        6,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, display: 'inline-block', boxShadow: `0 0 6px ${color}` }} />
      {status}
    </span>
  );
}
