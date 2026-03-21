/**
 * Client-side AI Engine
 * Mirrors the backend analysis + decision logic so the dashboard works
 * even when the API call returns an error or the backend is offline.
 */

// ── Data Agent ────────────────────────────────────────────────────────────
let clientTick = 0;

export function generateSnapshot() {
  clientTick += 1;
  const t       = clientTick;
  const anomaly = t % 13 === 0 || t % 17 === 0;
  const base    = 400 + Math.sin(t * 0.3) * 80;

  return {
    tick:       t,
    timestamp:  new Date().toISOString(),
    cost:       parseFloat((base + (anomaly ? 350 : 0) + Math.random() * 60).toFixed(2)),
    usage:      parseFloat((anomaly ? 28 + Math.random() * 8 : 60 + Math.sin(t * 0.5) * 25 + Math.random() * 10).toFixed(1)),
    efficiency: parseFloat((anomaly ? 44 + Math.random() * 12 : 75 + Math.sin(t * 0.4) * 18 + Math.random() * 8).toFixed(1)),
    sla:        anomaly ? 'AT RISK' : t % 7 === 0 ? 'WARNING' : 'HEALTHY',
    traffic:    parseFloat((1200 + Math.sin(t * 0.2) * 300 + Math.random() * 100).toFixed(0)),
    latency:    parseFloat((anomaly ? 420 + Math.random() * 200 : 85 + Math.random() * 40).toFixed(0)),
    errorRate:  parseFloat((anomaly ? 4.2 + Math.random() * 3 : 0.2 + Math.random() * 0.5).toFixed(2)),
    memUsage:   parseFloat((anomaly ? 85 + Math.random() * 10 : 45 + Math.random() * 20).toFixed(1)),
    cpuUsage:   parseFloat((anomaly ? 88 + Math.random() * 8  : 40 + Math.sin(t * 0.6) * 20 + Math.random() * 10).toFixed(1)),
  };
}

// ── Analysis Agent ────────────────────────────────────────────────────────
export function runAnalysis(snapshot, history = []) {
  const alerts   = [];
  const insights = [];
  const baseline = history.length > 0
    ? history.slice(-5).reduce((s, h) => s + h.cost, 0) / Math.min(history.length, 5)
    : snapshot.cost;

  // Rule 1 – Cost spike
  const costDelta = ((snapshot.cost - baseline) / baseline) * 100;
  if (costDelta > 30) {
    alerts.push({ id: Date.now() + 1, severity: 'high', title: 'Cost Spike Detected',
      message: `Operational cost surged ${costDelta.toFixed(1)}% above baseline ($${baseline.toFixed(0)}/hr) without proportional traffic growth — possible resource leak or misconfiguration.`,
      metric: `$${snapshot.cost.toFixed(0)}/hr vs $${baseline.toFixed(0)}/hr`, rule: 'cost_spike', timestamp: new Date().toLocaleTimeString() });
    insights.push({ icon: '⚡', text: `Server cost spiked ${costDelta.toFixed(1)}% without traffic growth → possible inefficiency`, confidence: Math.min(95, 60 + costDelta), type: 'cost_spike' });
  }

  // Rule 2 – Idle waste
  const idle = 100 - snapshot.usage;
  if (idle > 30) {
    alerts.push({ id: Date.now() + 2, severity: idle > 50 ? 'high' : 'medium', title: 'Resource Wastage',
      message: `${idle.toFixed(0)}% of provisioned capacity is idle (usage: ${snapshot.usage.toFixed(0)}%). Recommend scale-down or auto-scaling policy.`,
      metric: `${idle.toFixed(0)}% idle resources`, rule: 'idle_waste', timestamp: new Date().toLocaleTimeString() });
    insights.push({ icon: '🔋', text: `${idle.toFixed(0)}% resources idle — scale-down could save ~$${(snapshot.cost * idle / 100).toFixed(0)}/hr`, confidence: Math.min(98, 70 + idle / 2), type: 'idle_waste' });
  }

  // Rule 3 – SLA risk
  if (snapshot.efficiency < 70) {
    alerts.push({ id: Date.now() + 3, severity: snapshot.efficiency < 55 ? 'high' : 'medium', title: 'SLA Breach Risk',
      message: `Machine efficiency at ${snapshot.efficiency.toFixed(0)}% — below the 70% SLA threshold. Continued degradation may trigger penalty clauses.`,
      metric: `${snapshot.efficiency.toFixed(0)}% efficiency`, rule: 'sla_risk', timestamp: new Date().toLocaleTimeString() });
    insights.push({ icon: '🚨', text: `Efficiency ${snapshot.efficiency.toFixed(0)}% < 70% SLA threshold — breach imminent`, confidence: Math.min(99, 90 - snapshot.efficiency), type: 'sla_risk' });
  }

  // Rule 4 – Vendor pricing
  if (snapshot.cost > 800 && snapshot.usage < 70 && snapshot.usage > 40) {
    insights.push({ icon: '💡', text: `High cost ($${snapshot.cost.toFixed(0)}/hr) with moderate usage (${snapshot.usage.toFixed(0)}%) — vendor pricing suboptimal`, confidence: 72, type: 'vendor_issue' });
  }

  // Rule 5 – High latency
  if (snapshot.latency > 300) {
    alerts.push({ id: Date.now() + 4, severity: snapshot.latency > 600 ? 'high' : 'medium', title: 'High Latency Detected',
      message: `Response latency at ${snapshot.latency}ms — exceeds the 300ms threshold. Users may experience degraded performance.`,
      metric: `${snapshot.latency}ms latency`, rule: 'high_latency', timestamp: new Date().toLocaleTimeString() });
    insights.push({ icon: '⏱️', text: `Latency spike to ${snapshot.latency}ms — possible downstream bottleneck`, confidence: 80, type: 'high_latency' });
  }

  // Rule 6 – Error surge
  if (snapshot.errorRate > 2) {
    alerts.push({ id: Date.now() + 5, severity: snapshot.errorRate > 5 ? 'high' : 'medium', title: 'Error Rate Surge',
      message: `Error rate at ${snapshot.errorRate}% — above the 2% baseline. Investigate service logs immediately.`,
      metric: `${snapshot.errorRate}% error rate`, rule: 'error_surge', timestamp: new Date().toLocaleTimeString() });
    insights.push({ icon: '🐛', text: `${snapshot.errorRate}% error rate — service degradation detected`, confidence: 88, type: 'error_surge' });
  }

  return { alerts, insights };
}

// ── Decision Agent ────────────────────────────────────────────────────────
export function runDecisions(insights, snapshot) {
  const actions = [];
  insights.forEach((ins) => {
    if (ins.type === 'idle_waste') {
      actions.push({ id: Date.now() + Math.random(), title: 'Auto-Scale Down Resources',
        description: `Reduce provisioned capacity by ${Math.min(40, 100 - snapshot.usage).toFixed(0)}% to match actual demand using HPA or equivalent.`,
        type: 'scale_down', impact: `Save ~$${(snapshot.cost * (100 - snapshot.usage) / 200).toFixed(0)}/hr`,
        confidence: ins.confidence, risk: 'low', applied: false,
        beforeCost: snapshot.cost, afterCost: snapshot.cost * (snapshot.usage / 100 + 0.1) });
    }
    if (ins.type === 'cost_spike') {
      actions.push({ id: Date.now() + Math.random(), title: 'Restart Anomalous Services',
        description: 'Identify and restart processes showing memory/CPU bloat without proportional traffic justification.',
        type: 'restart_services', impact: 'Estimated 20–35% cost reduction',
        confidence: ins.confidence, risk: 'medium', applied: false,
        beforeCost: snapshot.cost, afterCost: snapshot.cost * 0.72 });
    }
    if (ins.type === 'sla_risk') {
      actions.push({ id: Date.now() + Math.random(), title: 'Failover to Backup Cluster',
        description: 'Route traffic to standby cluster while primary diagnostics run. Estimated failover: 90 seconds.',
        type: 'failover', impact: 'Restore efficiency to 85–95%',
        confidence: ins.confidence, risk: 'low', applied: false,
        beforeCost: snapshot.cost, afterCost: snapshot.cost * 1.05 });
    }
    if (ins.type === 'vendor_issue') {
      actions.push({ id: Date.now() + Math.random(), title: 'Switch to Spot Instances',
        description: 'Migrate non-critical workloads from on-demand to spot/preemptible instances with interruption handling.',
        type: 'vendor_switch', impact: '60–80% cost reduction on eligible workloads',
        confidence: ins.confidence, risk: 'medium', applied: false,
        beforeCost: snapshot.cost, afterCost: snapshot.cost * 0.45 });
    }
    if (ins.type === 'high_latency') {
      actions.push({ id: Date.now() + Math.random(), title: 'Enable Response Caching Layer',
        description: 'Activate Redis/Memcached caching for high-frequency read queries to reduce backend load.',
        type: 'optimize_cache', impact: 'Reduce latency by 40–70%',
        confidence: ins.confidence, risk: 'low', applied: false,
        beforeCost: snapshot.cost, afterCost: snapshot.cost * 0.88 });
    }
    if (ins.type === 'error_surge') {
      actions.push({ id: Date.now() + Math.random(), title: 'Roll Back to Stable Build',
        description: 'Revert the most recent deployment using blue-green or canary rollback to restore error rate < 0.5%.',
        type: 'restart_services', impact: 'Restore error rate to < 0.5%',
        confidence: ins.confidence, risk: 'medium', applied: false,
        beforeCost: snapshot.cost, afterCost: snapshot.cost * 0.95 });
    }
  });
  return actions;
}
