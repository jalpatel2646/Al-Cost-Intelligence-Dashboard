/**
 * ActionCard Component
 * Displays an autonomous action recommendation.
 * Shows before/after cost impact after AUTO-FIX is applied.
 */

import { useState } from 'react';
import { C, cardStyle, tagStyle, btnFillStyle, labelStyle } from '../utils/tokens.js';
import { RiskBadge, ConfidenceBar } from './UI.jsx';

export function ActionCard({ action, onApply }) {
  const [loading,  setLoading]  = useState(false);
  const [applied,  setApplied]  = useState(action.applied || false);

  const handle = () => {
    if (applied || loading) return;
    setLoading(true);
    // Simulate execution delay (Execution Agent working)
    setTimeout(() => {
      setApplied(true);
      setLoading(false);
      onApply(action.id);
    }, 1800);
  };

  const savings    = Math.max(0, (action.beforeCost || 0) - (action.afterCost || 0));
  const savingsPct = action.beforeCost > 0
    ? (savings / action.beforeCost * 100).toFixed(0)
    : 0;

  return (
    <div style={{
      ...cardStyle,
      border:     `1px solid ${applied ? C.green + '55' : C.border}`,
      background: applied ? '#001a0a' : C.card,
      transition: 'all 0.4s',
      marginBottom: 12,
      animation: 'fadeIn 0.3s ease',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ flex: 1 }}>
          {/* Badges row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <RiskBadge level={action.risk} />
            <span style={{ fontSize: 13, fontWeight: 700 }}>{action.title}</span>
            {applied && <span style={tagStyle(C.green)}>✓ APPLIED</span>}
          </div>

          {/* Description */}
          <div style={{ fontSize: 11, color: C.textMuted, lineHeight: 1.6, marginBottom: 12 }}>
            {action.description}
          </div>

          {/* Impact + confidence */}
          <div style={{ display: 'flex', gap: 20, marginBottom: 12, flexWrap: 'wrap' }}>
            <div>
              <div style={labelStyle}>IMPACT</div>
              <div style={{ fontSize: 12, color: C.green, fontWeight: 600 }}>{action.impact}</div>
            </div>
            <div>
              <div style={labelStyle}>TYPE</div>
              <div style={{ fontSize: 12, color: C.textMuted }}>{action.type?.replace(/_/g, ' ')}</div>
            </div>
          </div>

          <ConfidenceBar value={action.confidence || 0} />

          {/* Before / After impact (shown after applying) */}
          {applied && action.beforeCost > 0 && (
            <div style={{ marginTop: 14, padding: '10px 14px', background: '#002a12', borderRadius: 8, fontSize: 11 }}>
              <div style={{ color: C.textMuted, marginBottom: 4, fontSize: 10, letterSpacing: '1px' }}>BEFORE → AFTER IMPACT</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ color: C.red, fontWeight: 700 }}>${action.beforeCost.toFixed(0)}/hr</span>
                <span style={{ color: C.textDim }}>→</span>
                <span style={{ color: C.green, fontWeight: 700 }}>${action.afterCost.toFixed(0)}/hr</span>
                <span style={{ ...tagStyle(C.green), marginLeft: 4 }}>-{savingsPct}% (${savings.toFixed(0)}/hr saved)</span>
              </div>
            </div>
          )}
        </div>

        {/* AUTO-FIX button */}
        {!applied && (
          <button
            onClick={handle}
            disabled={loading}
            style={{
              ...btnFillStyle,
              minWidth: 120,
              opacity: loading ? 0.7 : 1,
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            {loading ? (
              <>
                <div style={{ width: 12, height: 12, border: `2px solid ${C.bg}44`, borderTopColor: C.bg, borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                Applying…
              </>
            ) : (
              '⚡ AUTO-FIX'
            )}
          </button>
        )}
      </div>
    </div>
  );
}
