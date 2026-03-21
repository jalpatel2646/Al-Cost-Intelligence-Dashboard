/**
 * Decision Engine (Decision Agent)
 * ─────────────────────────────────
 * Maps analysis insights to specific autonomous remediation actions.
 * Each action carries: title, description, estimated impact, confidence, risk.
 */

function runDecisionEngine(insights, snapshot) {
  const actions = [];

  insights.forEach((insight) => {
    switch (insight.type) {

      case 'idle_waste':
        actions.push({
          title:       'Auto-Scale Down Resources',
          description: `Reduce provisioned capacity by ${Math.min(40, 100 - snapshot.usage).toFixed(0)}% to match actual demand. Apply horizontal pod autoscaler (HPA) or equivalent.`,
          type:        'scale_down',
          impact:      `Save ~$${(snapshot.cost * (100 - snapshot.usage) / 200).toFixed(0)}/hr`,
          confidence:  insight.confidence,
          risk:        'low',
          beforeCost:  snapshot.cost,
          afterCost:   snapshot.cost * (snapshot.usage / 100 + 0.1),
          relatedInsightType: insight.type,
        });
        break;

      case 'cost_spike':
        actions.push({
          title:       'Restart Anomalous Services',
          description: 'Identify and restart processes showing memory/CPU bloat without proportional traffic justification. Apply graceful rolling restart.',
          type:        'restart_services',
          impact:      'Estimated 20–35% cost reduction',
          confidence:  insight.confidence,
          risk:        'medium',
          beforeCost:  snapshot.cost,
          afterCost:   snapshot.cost * 0.72,
          relatedInsightType: insight.type,
        });
        break;

      case 'sla_risk':
        actions.push({
          title:       'Failover to Backup Cluster',
          description: 'Route traffic to the standby cluster while primary cluster diagnostics run. Estimated failover time: 90 seconds.',
          type:        'failover',
          impact:      'Restore efficiency to 85–95%',
          confidence:  insight.confidence,
          risk:        'low',
          beforeCost:  snapshot.cost,
          afterCost:   snapshot.cost * 1.05,
          relatedInsightType: insight.type,
        });
        break;

      case 'vendor_issue':
        actions.push({
          title:       'Switch to Spot / Preemptible Instances',
          description: 'Migrate non-critical and batch workloads from on-demand instances to spot/preemptible instances. Implement interruption handling.',
          type:        'vendor_switch',
          impact:      '60–80% cost reduction on eligible workloads',
          confidence:  insight.confidence,
          risk:        'medium',
          beforeCost:  snapshot.cost,
          afterCost:   snapshot.cost * 0.45,
          relatedInsightType: insight.type,
        });
        break;

      case 'high_latency':
        actions.push({
          title:       'Enable Response Caching Layer',
          description: 'Activate Redis/Memcached caching for high-frequency read queries to reduce backend load and improve response times.',
          type:        'optimize_cache',
          impact:      'Reduce latency by 40–70%',
          confidence:  insight.confidence,
          risk:        'low',
          beforeCost:  snapshot.cost,
          afterCost:   snapshot.cost * 0.88,
          relatedInsightType: insight.type,
        });
        break;

      case 'error_surge':
        actions.push({
          title:       'Roll Back to Previous Stable Build',
          description: 'Revert the most recent deployment using blue-green or canary rollback strategy to restore error rate below 0.5%.',
          type:        'restart_services',
          impact:      'Restore error rate to < 0.5%',
          confidence:  insight.confidence,
          risk:        'medium',
          beforeCost:  snapshot.cost,
          afterCost:   snapshot.cost * 0.95,
          relatedInsightType: insight.type,
        });
        break;

      default:
        break;
    }
  });

  return actions;
}

module.exports = { runDecisionEngine };
