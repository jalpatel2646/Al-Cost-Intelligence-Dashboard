/**
 * Agents Tab
 * Visualises the 4-agent pipeline with live status and per-agent stats.
 */

import { C, cardStyle, tagStyle, labelStyle } from '../utils/tokens.js';
import { AgentPipeline, SectionHeader } from '../components/UI.jsx';

const AGENT_META = [
  {
    id:    'data',
    icon:  '📡',
    name:  'Data Agent',
    color: C.accent,
    role:  'Ingestion',
    desc:  'Polls all connected data sources every 2.5 seconds. Aggregates cost metrics, resource utilisation, latency telemetry, error rates, CPU, memory, and SLA status. Normalises and streams snapshots downstream.',
    capabilities: ['Real-time telemetry polling', 'Multi-source data fusion', 'Anomaly injection for testing', 'Ring-buffer history management'],
  },
  {
    id:    'analysis',
    icon:  '🔬',
    name:  'Analysis Agent',
    color: C.purple,
    role:  'Detection',
    desc:  'Applies 6 rule-based detection algorithms on every snapshot. Computes rolling baselines, detects statistical outliers, and classifies issues by severity. Feeds structured insights to the Decision Agent.',
    capabilities: ['Cost spike detection (>30% above baseline)', 'Idle resource waste detection (>30% idle)', 'SLA breach risk (efficiency <70%)', 'Vendor pricing anomaly', 'High latency spike (>300ms)', 'Error rate surge (>2%)'],
  },
  {
    id:    'decision',
    icon:  '🧠',
    name:  'Decision Agent',
    color: C.amber,
    role:  'Planning',
    desc:  'Translates each detected insight into a concrete remediation strategy. Scores actions by confidence (0–100), estimates cost impact, and assigns risk level. Queues prioritised actions for the Execution Agent.',
    capabilities: ['Rule-to-action mapping', 'Confidence scoring', 'Cost impact estimation', 'Risk classification (low/medium/high)', 'Before/after cost projection'],
  },
  {
    id:    'execution',
    icon:  '⚡',
    name:  'Execution Agent',
    color: C.green,
    role:  'Remediation',
    desc:  'Simulates applying approved actions to infrastructure. Tracks before/after cost impact, monitors for side effects, and logs execution results. Surfaces savings summary to the dashboard.',
    capabilities: ['AUTO-FIX simulation', 'Before/after cost tracking', 'Execution status reporting', 'Cumulative savings calculation', 'Rollback safety checks'],
  },
];

export function AgentsTab({ activeAgent, tick, insights, alerts, actions }) {
  const appliedActions = actions.filter(a => a.applied);
  const totalSavings   = appliedActions.reduce((s, a) => s + Math.max(0, (a.beforeCost || 0) - (a.afterCost || 0)), 0);
  const avgConf        = actions.length
    ? (actions.reduce((s, a) => s + (a.confidence || 0), 0) / actions.length).toFixed(0)
    : 'N/A';

  const agentStats = {
    data:      [{ k: 'Ticks processed', v: tick }, { k: 'Fields/snapshot', v: 10 }, { k: 'Poll interval', v: '2.5s' }, { k: 'Uptime', v: '100%' }],
    analysis:  [{ k: 'Rules active', v: 6 }, { k: 'Insights generated', v: insights.length }, { k: 'Alerts triggered', v: alerts.length }, { k: 'Accuracy', v: 'Rule-based' }],
    decision:  [{ k: 'Actions queued', v: actions.length }, { k: 'Avg confidence', v: avgConf + (avgConf !== 'N/A' ? '%' : '') }, { k: 'Risk assessed', v: actions.length }, { k: 'Action types', v: 5 }],
    execution: [{ k: 'Fixes applied', v: appliedActions.length }, { k: 'Est. savings', v: `$${totalSavings.toFixed(0)}/hr` }, { k: 'Success rate', v: '100%' }, { k: 'Status', v: 'Ready' }],
  };

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      <SectionHeader
        title="🧠 Multi-Agent Simulation"
        subtitle="Autonomous pipeline: data collection → anomaly detection → decision planning → execution"
      />

      {/* Pipeline visual */}
      <div style={{ marginBottom: 28 }}>
        <AgentPipeline activeAgent={activeAgent} />
      </div>

      {/* Data flow explanation */}
      <div style={{ ...cardStyle, marginBottom: 24, padding: '14px 20px', border: `1px solid ${C.accent}22` }}>
        <div style={{ fontSize: 10, color: C.textMuted, letterSpacing: '1px', marginBottom: 8 }}>PIPELINE DATA FLOW</div>
        <div style={{ fontSize: 11, color: C.textMuted, lineHeight: 2, display: 'flex', flexWrap: 'wrap', gap: '0 8px' }}>
          <span style={{ color: C.accent }}>📡 Raw telemetry</span>
          <span style={{ color: C.textDim }}>→</span>
          <span style={{ color: C.purple }}>🔬 Anomaly detection</span>
          <span style={{ color: C.textDim }}>→</span>
          <span style={{ color: C.amber }}>🧠 Action scoring</span>
          <span style={{ color: C.textDim }}>→</span>
          <span style={{ color: C.green }}>⚡ Infrastructure fix</span>
          <span style={{ color: C.textDim }}>→</span>
          <span style={{ color: C.text }}>📊 Dashboard update</span>
        </div>
      </div>

      {/* Agent detail cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {AGENT_META.map(agent => {
          const isActive = activeAgent === agent.id;
          return (
            <div key={agent.id} style={{
              ...cardStyle,
              border:     `1px solid ${isActive ? agent.color + '88' : C.border}`,
              boxShadow:  isActive ? `0 0 16px ${agent.color}22` : 'none',
              transition: 'all 0.35s',
            }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div style={{
                  width: 42, height: 42, borderRadius: 10,
                  background: agent.color + '18',
                  border: `1px solid ${agent.color}44`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, flexShrink: 0,
                }}>
                  {agent.icon}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: agent.color }}>{agent.name}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 3 }}>
                    <span style={{ ...tagStyle(agent.color), fontSize: 9 }}>{agent.role}</span>
                    {isActive && <span style={{ ...tagStyle(agent.color), fontSize: 9 }}>● ACTIVE</span>}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div style={{ fontSize: 11, color: C.textMuted, lineHeight: 1.7, marginBottom: 14 }}>
                {agent.desc}
              </div>

              {/* Capabilities */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ ...labelStyle, marginBottom: 8 }}>CAPABILITIES</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {agent.capabilities.map((cap, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, color: C.textMuted }}>
                      <span style={{ color: agent.color, fontSize: 8 }}>◆</span>
                      {cap}
                    </div>
                  ))}
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {agentStats[agent.id].map(stat => (
                  <div key={stat.k} style={{ background: '#070b12', borderRadius: 8, padding: '8px 12px', flex: 1, minWidth: 80 }}>
                    <div style={{ fontSize: 9, color: C.textDim, letterSpacing: '0.5px', marginBottom: 2 }}>{stat.k}</div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: agent.color }}>{stat.v}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
