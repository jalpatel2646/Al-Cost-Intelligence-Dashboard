/**
 * Overview Tab
 * Shows metric cards and all charts.
 */

import { C, cardStyle } from '../utils/tokens.js';
import { MetricCard, StatusPill } from '../components/UI.jsx';
import { CostChart, EfficiencyChart, ResourcePie, TrafficChart, SystemChart } from '../components/Charts.jsx';

export function OverviewTab({ snapshot, history }) {
  const prev = history.length > 2 ? history[history.length - 2] : null;
  const costTrend = prev ? ((snapshot?.cost - prev.cost) / prev.cost) * 100 : undefined;
  const slaColor  = snapshot?.sla === 'HEALTHY' ? C.green : snapshot?.sla === 'WARNING' ? C.amber : C.red;

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>

      {/* Metric Cards */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 20, flexWrap: 'wrap' }}>
        <MetricCard
          icon="💰" label="OPERATIONAL COST"
          value={snapshot?.cost?.toFixed(0) ?? '---'} unit="/hr"
          color={snapshot?.cost > 700 ? C.red : C.accent}
          sub="per hour · rolling average"
          trend={costTrend}
        />
        <MetricCard
          icon="⚙️" label="RESOURCE USAGE"
          value={snapshot?.usage?.toFixed(0) ?? '---'} unit="%"
          color={snapshot?.usage < 40 ? C.amber : C.green}
          sub="of provisioned capacity"
        />
        <MetricCard
          icon="📈" label="MACHINE EFFICIENCY"
          value={snapshot?.efficiency?.toFixed(0) ?? '---'} unit="%"
          color={snapshot?.efficiency < 70 ? C.red : C.green}
          sub="70% SLA minimum threshold"
        />
        <MetricCard
          icon="🌐" label="REQUEST TRAFFIC"
          value={snapshot?.traffic ?? '---'} unit="/min"
          color={C.purple}
          sub={`Error rate: ${snapshot?.errorRate ?? '---'}%`}
        />
        <MetricCard
          icon="⏱️" label="AVG LATENCY"
          value={snapshot?.latency ?? '---'} unit="ms"
          color={snapshot?.latency > 300 ? C.red : C.green}
          sub="p95 response time"
        />
      </div>

      {/* SLA Status banner */}
      {snapshot?.sla && (
        <div style={{
          ...cardStyle,
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 20px',
          border: `1px solid ${slaColor}44`,
          background: slaColor + '0d',
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.textMuted }}>SLA STATUS</div>
          <StatusPill status={snapshot.sla} />
          <div style={{ fontSize: 11, color: C.textMuted }}>
            CPU: <span style={{ color: C.text }}>{snapshot.cpuUsage ?? '---'}%</span>
            &nbsp;·&nbsp;
            MEM: <span style={{ color: C.text }}>{snapshot.memUsage ?? '---'}%</span>
            &nbsp;·&nbsp;
            Tick #{snapshot.tick ?? '---'}
          </div>
        </div>
      )}

      {/* Charts grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 280px', gap: 16, marginBottom: 16 }}>
        <CostChart data={history} />
        <EfficiencyChart data={history} />
        <ResourcePie snapshot={snapshot} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <TrafficChart data={history} />
        <SystemChart  data={history} />
      </div>
    </div>
  );
}
