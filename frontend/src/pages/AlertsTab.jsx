/**
 * Alerts Tab
 * Displays all active alerts with severity breakdown and dismiss controls.
 */

import { C, cardStyle, btnStyle, tagStyle } from '../utils/tokens.js';
import { AlertCard } from '../components/AlertCard.jsx';
import { SectionHeader, EmptyState } from '../components/UI.jsx';
import { SEV } from '../utils/tokens.js';

export function AlertsTab({ alerts, onDismiss, onClearAll }) {
  const counts = {
    high:   alerts.filter(a => a.severity === 'high').length,
    medium: alerts.filter(a => a.severity === 'medium').length,
    low:    alerts.filter(a => a.severity === 'low').length,
  };

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      <SectionHeader
        title="🚨 Smart Alert System"
        subtitle="Real-time anomaly detection · Auto-severity classification · Web Audio notifications"
        right={
          alerts.length > 0 && (
            <button onClick={onClearAll} style={{ ...btnStyle, fontSize: 11, borderColor: C.red + '66', color: C.red }}>
              Clear All
            </button>
          )
        }
      />

      {/* Severity summary bar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        {Object.entries(SEV).map(([k, v]) => (
          <div key={k} style={{
            ...cardStyle,
            padding:    '10px 18px',
            border:     `1px solid ${v.color}44`,
            background: v.bg,
            display:    'flex',
            alignItems: 'center',
            gap:        10,
            flex:       1,
            minWidth:   120,
          }}>
            <span style={{ fontSize: 20 }}>{v.icon}</span>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, color: v.color, lineHeight: 1 }}>{counts[k]}</div>
              <div style={{ fontSize: 10, color: C.textMuted, letterSpacing: '1px', marginTop: 2 }}>{v.label}</div>
            </div>
          </div>
        ))}
        <div style={{
          ...cardStyle,
          padding:    '10px 18px',
          display:    'flex',
          alignItems: 'center',
          gap:        10,
          flex:       1,
          minWidth:   120,
        }}>
          <span style={{ fontSize: 20 }}>📋</span>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: C.accent, lineHeight: 1 }}>{alerts.length}</div>
            <div style={{ fontSize: 10, color: C.textMuted, letterSpacing: '1px', marginTop: 2 }}>TOTAL</div>
          </div>
        </div>
      </div>

      {/* Alert rules legend */}
      <div style={{ ...cardStyle, marginBottom: 20, padding: '12px 18px' }}>
        <div style={{ fontSize: 10, color: C.textMuted, letterSpacing: '1px', marginBottom: 10 }}>DETECTION RULES ACTIVE</div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {[
            { rule: 'cost_spike',   label: 'Cost Spike >30%',    color: C.red    },
            { rule: 'idle_waste',   label: 'Idle Waste >30%',    color: C.amber  },
            { rule: 'sla_risk',     label: 'Efficiency <70%',    color: C.red    },
            { rule: 'vendor_issue', label: 'Vendor Anomaly',     color: C.purple },
            { rule: 'high_latency', label: 'Latency >300ms',     color: C.amber  },
            { rule: 'error_surge',  label: 'Error Rate >2%',     color: C.red    },
          ].map(r => (
            <span key={r.rule} style={{ ...tagStyle(r.color), fontSize: 10 }}>
              ● {r.label}
            </span>
          ))}
        </div>
      </div>

      {/* Alert list */}
      {alerts.length === 0 ? (
        <EmptyState icon="✅" message="All systems nominal — no active alerts. The analysis engine is monitoring continuously." />
      ) : (
        <div>
          {/* High severity first */}
          {['high', 'medium', 'low'].map(sev => {
            const group = alerts.filter(a => a.severity === sev);
            if (!group.length) return null;
            return (
              <div key={sev} style={{ marginBottom: 4 }}>
                <div style={{ fontSize: 10, color: SEV[sev].color, letterSpacing: '1.5px', marginBottom: 8, paddingLeft: 2 }}>
                  {SEV[sev].label} SEVERITY ({group.length})
                </div>
                {group.map(a => (
                  <AlertCard key={a.id} alert={a} onDismiss={onDismiss} />
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
