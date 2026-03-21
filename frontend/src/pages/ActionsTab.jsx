/**
 * Actions Tab
 * Displays AI-generated autonomous action recommendations.
 * Shows cumulative savings after AUTO-FIX is applied.
 */

import { C, cardStyle, tagStyle } from '../utils/tokens.js';
import { ActionCard } from '../components/ActionCard.jsx';
import { SectionHeader, EmptyState } from '../components/UI.jsx';

export function ActionsTab({ actions, onApply, totalSaved }) {
  const applied   = actions.filter(a => a.applied);
  const pending   = actions.filter(a => !a.applied);

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      <SectionHeader
        title="⚡ Autonomous Action Engine"
        subtitle="AI-generated corrective actions · Click AUTO-FIX to trigger Execution Agent · Before/after impact shown"
      />

      {/* Savings summary */}
      {applied.length > 0 && (
        <div style={{
          ...cardStyle,
          marginBottom: 20,
          border:     `1px solid ${C.green}55`,
          background: '#001a0a',
          display:    'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}>
          <div>
            <div style={{ fontSize: 10, color: C.textMuted, letterSpacing: '1.5px', marginBottom: 4 }}>EXECUTION AGENT REPORT</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: C.green }}>
              ${totalSaved.toFixed(0)}<span style={{ fontSize: 13, fontWeight: 400, color: C.textMuted }}>/hr estimated savings</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: C.green }}>{applied.length}</div>
              <div style={{ fontSize: 10, color: C.textMuted }}>APPLIED</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: C.amber }}>{pending.length}</div>
              <div style={{ fontSize: 10, color: C.textMuted }}>PENDING</div>
            </div>
          </div>
        </div>
      )}

      {/* Action type legend */}
      <div style={{ ...cardStyle, marginBottom: 20, padding: '12px 18px' }}>
        <div style={{ fontSize: 10, color: C.textMuted, letterSpacing: '1px', marginBottom: 10 }}>ACTION TYPES</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { type: 'scale_down',       label: 'Scale Down',       color: C.green  },
            { type: 'restart_services', label: 'Restart Services',  color: C.amber  },
            { type: 'failover',         label: 'Failover',          color: C.accent },
            { type: 'vendor_switch',    label: 'Vendor Switch',     color: C.purple },
            { type: 'optimize_cache',   label: 'Cache Optimize',    color: C.pink   },
          ].map(t => (
            <span key={t.type} style={{ ...tagStyle(t.color), fontSize: 10 }}>{t.label}</span>
          ))}
        </div>
      </div>

      {/* Actions list */}
      {actions.length === 0 ? (
        <EmptyState icon="⚡" message="No actions queued — the Decision Agent is monitoring for inefficiencies. Actions appear when anomalies are detected." />
      ) : (
        <div>
          {pending.length > 0 && (
            <div style={{ marginBottom: 4 }}>
              <div style={{ fontSize: 10, color: C.amber, letterSpacing: '1.5px', marginBottom: 10, paddingLeft: 2 }}>
                PENDING ACTIONS ({pending.length})
              </div>
              {pending.map(a => <ActionCard key={a.id} action={a} onApply={onApply} />)}
            </div>
          )}
          {applied.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 10, color: C.green, letterSpacing: '1.5px', marginBottom: 10, paddingLeft: 2 }}>
                APPLIED ACTIONS ({applied.length})
              </div>
              {applied.map(a => <ActionCard key={a.id} action={a} onApply={onApply} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
