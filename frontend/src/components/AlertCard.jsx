/**
 * AlertCard Component
 * Shows a single alert with severity-based glow pulse for HIGH alerts.
 */

import { useState, useEffect } from 'react';
import { C, SEV, tagStyle } from '../utils/tokens.js';

export function AlertCard({ alert, onDismiss }) {
  const s            = SEV[alert.severity] || SEV.low;
  const [vis,   setVis]   = useState(true);
  const [pulse, setPulse] = useState(true);

  // Pulse border for high-severity alerts
  useEffect(() => {
    if (alert.severity !== 'high') return;
    const t = setInterval(() => setPulse(p => !p), 900);
    return () => clearInterval(t);
  }, [alert.severity]);

  if (!vis) return null;

  return (
    <div style={{
      background:   s.bg,
      border:       `1px solid ${s.color}${alert.severity === 'high' && pulse ? '99' : '33'}`,
      borderRadius: '10px',
      padding:      '14px 16px',
      marginBottom: 10,
      transition:   'border-color 0.4s, box-shadow 0.4s',
      boxShadow:    alert.severity === 'high' && pulse ? `0 0 16px ${s.color}33` : 'none',
      animation:    'fadeIn 0.3s ease',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1 }}>
          {/* Header row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <span style={tagStyle(s.color)}>{s.label}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: s.color }}>{alert.title}</span>
          </div>
          {/* Message */}
          <div style={{ fontSize: 11, color: C.textMuted, lineHeight: 1.6 }}>{alert.message}</div>
          {/* Footer */}
          <div style={{ display: 'flex', gap: 16, marginTop: 8, flexWrap: 'wrap' }}>
            {alert.metric && (
              <span style={{ fontSize: 10, color: C.textDim }}>
                <span style={{ color: s.color, fontWeight: 700 }}>📊 </span>{alert.metric}
              </span>
            )}
            {alert.timestamp && (
              <span style={{ fontSize: 10, color: C.textDim }}>🕐 {alert.timestamp}</span>
            )}
            {alert.rule && (
              <span style={{ ...tagStyle(C.textDim), fontSize: 9 }}>RULE: {alert.rule}</span>
            )}
          </div>
        </div>
        {/* Dismiss button */}
        <button
          onClick={() => { setVis(false); onDismiss(alert.id); }}
          style={{ background: 'none', border: 'none', color: C.textDim, fontSize: 18, lineHeight: 1, padding: 2, flexShrink: 0 }}
        >✕</button>
      </div>
    </div>
  );
}
