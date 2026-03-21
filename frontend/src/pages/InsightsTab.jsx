/**
 * Insights Tab
 * Displays AI analysis insights with confidence scores and raw snapshot data.
 */

import { C, cardStyle, labelStyle, tagStyle } from '../utils/tokens.js';
import { ConfidenceBar, SectionHeader, EmptyState } from '../components/UI.jsx';

export function InsightsTab({ insights, snapshot }) {
  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      <SectionHeader
        title="💡 AI Cost Analysis Engine"
        subtitle="Automated intelligence from the Analysis Agent · Updated every 3 ticks · 6 rules active"
      />

      {/* Insight cards */}
      {insights.length === 0 ? (
        <EmptyState icon="🔬" message="Analysis engine running — insights appear automatically when anomalies are detected in the incoming telemetry stream." />
      ) : (
        <div style={{ marginBottom: 24 }}>
          {insights.map((ins, i) => (
            <div key={i} style={{
              ...cardStyle,
              marginBottom: 12,
              border:    `1px solid ${C.accent}22`,
              animation: 'slideIn 0.3s ease',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  {/* Insight text */}
                  <div style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 14, display: 'flex', gap: 10 }}>
                    <span style={{ fontSize: 20, flexShrink: 0 }}>{ins.icon}</span>
                    <span style={{ color: C.text }}>{ins.text}</span>
                  </div>
                  <ConfidenceBar value={ins.confidence || 0} />
                </div>
                <div style={{ flexShrink: 0 }}>
                  <span style={tagStyle(ins.confidence > 80 ? C.green : ins.confidence > 60 ? C.amber : C.red)}>
                    {ins.confidence > 80 ? 'HIGH CONF' : ins.confidence > 60 ? 'MED CONF' : 'LOW CONF'}
                  </span>
                  <div style={{ fontSize: 9, color: C.textDim, marginTop: 4, textAlign: 'center' }}>
                    {ins.type?.replace(/_/g, ' ')}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Insight type guide */}
      <div style={{ ...cardStyle, marginBottom: 20 }}>
        <div style={{ ...labelStyle, marginBottom: 12 }}>INSIGHT CLASSIFICATION GUIDE</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            { icon: '⚡', type: 'cost_spike',   label: 'Cost Spike',     desc: 'Cost > 30% above rolling baseline',     conf: '60–95%' },
            { icon: '🔋', type: 'idle_waste',   label: 'Idle Waste',     desc: 'Resource idle capacity > 30%',           conf: '70–98%' },
            { icon: '🚨', type: 'sla_risk',     label: 'SLA Risk',       desc: 'Machine efficiency below 70%',           conf: '75–99%' },
            { icon: '💡', type: 'vendor_issue', label: 'Vendor Issue',   desc: 'High cost with moderate usage pattern',  conf: '72%'    },
            { icon: '⏱️', type: 'high_latency', label: 'High Latency',   desc: 'Response latency exceeds 300ms',         conf: '80%'    },
            { icon: '🐛', type: 'error_surge',  label: 'Error Surge',    desc: 'Error rate exceeds 2% threshold',        conf: '88%'    },
          ].map(g => (
            <div key={g.type} style={{ background: '#070b12', borderRadius: 8, padding: '10px 14px', display: 'flex', gap: 10 }}>
              <span style={{ fontSize: 16, flexShrink: 0 }}>{g.icon}</span>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 2 }}>{g.label}</div>
                <div style={{ fontSize: 10, color: C.textMuted, lineHeight: 1.5 }}>{g.desc}</div>
                <div style={{ fontSize: 10, color: C.accent, marginTop: 3 }}>Confidence: {g.conf}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Raw snapshot */}
      <div style={cardStyle}>
        <div style={{ ...labelStyle, marginBottom: 12 }}>LATEST DATA AGENT SNAPSHOT (RAW)</div>
        {snapshot ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
            {Object.entries(snapshot).map(([k, v]) => (
              <div key={k} style={{ background: '#070b12', borderRadius: 8, padding: '8px 12px' }}>
                <div style={{ fontSize: 9, color: C.textDim, letterSpacing: '0.5px', marginBottom: 2 }}>{k.toUpperCase()}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text, wordBreak: 'break-all' }}>
                  {typeof v === 'string' && v.length > 30 ? v.slice(0, 28) + '…' : String(v)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ color: C.textDim, fontSize: 12 }}>Waiting for first snapshot…</div>
        )}
      </div>
    </div>
  );
}
