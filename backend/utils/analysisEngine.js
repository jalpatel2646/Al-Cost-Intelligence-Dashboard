/**
 * AI Analysis Engine
 * ─────────────────
 * Rule-based engine that analyses operational snapshots and produces:
 *   - alerts   (persisted to MongoDB)
 *   - insights (used by DecisionAgent)
 *
 * Rules:
 *   1. Cost spike    — current cost > 30% above 5-period rolling baseline
 *   2. Idle waste    — idle capacity > 30%
 *   3. SLA risk      — machine efficiency < 70%
 *   4. Vendor issue  — high cost + moderate usage pattern
 *   5. High latency  — latency > 300 ms
 *   6. Error surge   — error rate > 2%
 */

function computeBaseline(history) {
  if (!history || history.length === 0) return null;
  const slice = history.slice(-5);
  return slice.reduce((sum, s) => sum + s.cost, 0) / slice.length;
}

function runAnalysisEngine(snapshot, history = []) {
  const alerts   = [];
  const insights = [];
  const baseline = computeBaseline(history) || snapshot.cost;

  // ── Rule 1: Cost spike ──────────────────────────────────────────────────
  const costDelta = ((snapshot.cost - baseline) / baseline) * 100;
  if (costDelta > 30) {
    alerts.push({
      severity: 'high',
      title:    'Cost Spike Detected',
      message:  `Operational cost surged ${costDelta.toFixed(1)}% above the 5-period baseline ($${baseline.toFixed(0)}/hr) without proportional traffic growth — possible resource leak or misconfiguration.`,
      metric:   `$${snapshot.cost.toFixed(0)}/hr vs $${baseline.toFixed(0)}/hr baseline`,
      rule:     'cost_spike',
    });
    insights.push({
      icon:       '⚡',
      text:       `Server cost increased ${costDelta.toFixed(1)}% without traffic growth → possible inefficiency`,
      confidence: Math.min(95, 60 + costDelta),
      type:       'cost_spike',
    });
  }

  // ── Rule 2: Idle waste ──────────────────────────────────────────────────
  const idleRatio = 100 - snapshot.usage;
  if (idleRatio > 30) {
    const estSaving = (snapshot.cost * idleRatio / 100).toFixed(0);
    alerts.push({
      severity: idleRatio > 50 ? 'high' : 'medium',
      title:    'Resource Wastage',
      message:  `${idleRatio.toFixed(0)}% of provisioned capacity is idle. Current usage: ${snapshot.usage.toFixed(0)}%. Recommend scale-down or auto-scaling policy.`,
      metric:   `${idleRatio.toFixed(0)}% idle resources`,
      rule:     'idle_waste',
    });
    insights.push({
      icon:       '🔋',
      text:       `${idleRatio.toFixed(0)}% of resources are idle — scale-down could save ~$${estSaving}/hr`,
      confidence: Math.min(98, 70 + idleRatio / 2),
      type:       'idle_waste',
    });
  }

  // ── Rule 3: SLA risk ────────────────────────────────────────────────────
  if (snapshot.efficiency < 70) {
    alerts.push({
      severity: snapshot.efficiency < 55 ? 'high' : 'medium',
      title:    'SLA Breach Risk',
      message:  `Machine efficiency at ${snapshot.efficiency.toFixed(0)}% — below the SLA threshold of 70%. Continued degradation may trigger penalty clauses.`,
      metric:   `${snapshot.efficiency.toFixed(0)}% efficiency`,
      rule:     'sla_risk',
    });
    insights.push({
      icon:       '🚨',
      text:       `Efficiency ${snapshot.efficiency.toFixed(0)}% < 70% SLA threshold — breach imminent on current trajectory`,
      confidence: Math.min(99, 90 - snapshot.efficiency),
      type:       'sla_risk',
    });
  }

  // ── Rule 4: Vendor pricing anomaly ──────────────────────────────────────
  if (snapshot.cost > 800 && snapshot.usage < 70 && snapshot.usage > 40) {
    insights.push({
      icon:       '💡',
      text:       `High cost ($${snapshot.cost.toFixed(0)}/hr) with only moderate usage (${snapshot.usage.toFixed(0)}%) — vendor pricing may be suboptimal`,
      confidence: 72,
      type:       'vendor_issue',
    });
  }

  // ── Rule 5: High latency ────────────────────────────────────────────────
  if (snapshot.latency > 300) {
    alerts.push({
      severity: snapshot.latency > 600 ? 'high' : 'medium',
      title:    'High Latency Detected',
      message:  `Response latency at ${snapshot.latency}ms — exceeds the 300ms warning threshold. Users may experience degraded performance.`,
      metric:   `${snapshot.latency}ms latency`,
      rule:     'high_latency',
    });
    insights.push({
      icon:       '⏱️',
      text:       `Latency spike to ${snapshot.latency}ms — possible downstream bottleneck or overloaded service`,
      confidence: 80,
      type:       'high_latency',
    });
  }

  // ── Rule 6: Error surge ─────────────────────────────────────────────────
  if (snapshot.errorRate > 2) {
    alerts.push({
      severity: snapshot.errorRate > 5 ? 'high' : 'medium',
      title:    'Error Rate Surge',
      message:  `Error rate at ${snapshot.errorRate}% — significantly above the 2% baseline. Investigate service logs immediately.`,
      metric:   `${snapshot.errorRate}% error rate`,
      rule:     'error_surge',
    });
    insights.push({
      icon:       '🐛',
      text:       `${snapshot.errorRate}% error rate — service degradation detected, may be related to recent deployment`,
      confidence: 88,
      type:       'error_surge',
    });
  }

  return { alerts, insights };
}

module.exports = { runAnalysisEngine };
