/**
 * Report Tab
 * Generates and downloads a full operational intelligence report as JSON.
 */

import { useState } from 'react';
import { C, cardStyle, btnFillStyle, btnStyle, labelStyle, tagStyle } from '../utils/tokens.js';
import { SectionHeader } from '../components/UI.jsx';
import { reportAPI } from '../utils/api.js';

export function ReportTab({ snapshot, alerts, actions, insights, history, user }) {
  const [generating, setGenerating] = useState(false);
  const [lastReport, setLastReport] = useState(null);

  const applied      = actions.filter(a => a.applied);
  const totalSavings = applied.reduce((s, a) => s + Math.max(0, (a.beforeCost || 0) - (a.afterCost || 0)), 0);

  const buildLocalReport = () => ({
    meta: {
      generatedAt:   new Date().toISOString(),
      generatedBy:   user?.name || 'Unknown',
      reportVersion: '1.0.0',
    },
    summary: {
      currentCostPerHour:      snapshot?.cost       ?? null,
      currentEfficiency:       snapshot?.efficiency ?? null,
      currentUsage:            snapshot?.usage       ?? null,
      currentSLA:              snapshot?.sla         ?? null,
      currentLatency:          snapshot?.latency     ?? null,
      currentErrorRate:        snapshot?.errorRate   ?? null,
      totalAlertsActive:       alerts.length,
      alertsBySeverity: {
        high:   alerts.filter(a => a.severity === 'high').length,
        medium: alerts.filter(a => a.severity === 'medium').length,
        low:    alerts.filter(a => a.severity === 'low').length,
      },
      totalActionsRecommended: actions.length,
      actionsApplied:          applied.length,
      estimatedHourlySavings:  `$${totalSavings.toFixed(2)}/hr`,
      estimatedDailySavings:   `$${(totalSavings * 24).toFixed(2)}/day`,
      estimatedMonthlySavings: `$${(totalSavings * 24 * 30).toFixed(2)}/month`,
    },
    insights,
    alerts:    alerts.slice(0, 20),
    actions,
    snapshots: history.slice(-20),
  });

  const downloadReport = async () => {
    setGenerating(true);
    try {
      let report;
      try {
        const res = await reportAPI.generate();
        report = res.data.report;
      } catch (_) {
        report = buildLocalReport();
      }

      setLastReport(report);
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `ciq-report-${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setGenerating(false);
    }
  };

  const report = lastReport || buildLocalReport();

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      <SectionHeader
        title="📁 Report Generation"
        subtitle="Full operational intelligence report · JSON export · Covers costs, alerts, actions, and savings"
        right={
          <button onClick={downloadReport} disabled={generating} style={{ ...btnFillStyle, fontSize: 12 }}>
            {generating ? '⏳ Generating…' : '⬇ Download JSON Report'}
          </button>
        }
      />

      {/* Summary metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Current Cost',     value: `$${snapshot?.cost?.toFixed(0) ?? '---'}/hr`,        color: C.accent },
          { label: 'Efficiency',       value: `${snapshot?.efficiency?.toFixed(0) ?? '---'}%`,     color: snapshot?.efficiency < 70 ? C.red : C.green },
          { label: 'Active Alerts',    value: alerts.length,                                         color: alerts.some(a => a.severity === 'high') ? C.red : C.amber },
          { label: 'Actions Applied',  value: applied.length,                                        color: C.green },
          { label: 'Hourly Savings',   value: `$${totalSavings.toFixed(0)}/hr`,                    color: C.green },
          { label: 'Daily Savings',    value: `$${(totalSavings * 24).toFixed(0)}/day`,            color: C.green },
          { label: 'Monthly Savings',  value: `$${(totalSavings * 720).toFixed(0)}/mo`,            color: C.green },
          { label: 'Insights Found',   value: insights.length,                                       color: C.purple },
        ].map(m => (
          <div key={m.label} style={{ ...cardStyle, padding: '14px 18px' }}>
            <div style={{ ...labelStyle, marginBottom: 6 }}>{m.label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: m.color }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* Report preview */}
      <div style={{ ...cardStyle, marginBottom: 20 }}>
        <div style={{ ...labelStyle, marginBottom: 12 }}>REPORT PREVIEW</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
          {/* Alert breakdown */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 10, color: C.textMuted }}>ALERT BREAKDOWN</div>
            {['high', 'medium', 'low'].map(sev => {
              const cnt   = alerts.filter(a => a.severity === sev).length;
              const color = { high: C.red, medium: C.amber, low: C.green }[sev];
              return (
                <div key={sev} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ ...tagStyle(color), fontSize: 10 }}>{sev.toUpperCase()}</span>
                  <div style={{ flex: 1, height: 4, background: C.border, borderRadius: 2, margin: '0 10px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${alerts.length ? (cnt / alerts.length) * 100 : 0}%`, background: color, borderRadius: 2 }} />
                  </div>
                  <span style={{ fontSize: 12, color, fontWeight: 700, minWidth: 20, textAlign: 'right' }}>{cnt}</span>
                </div>
              );
            })}
          </div>

          {/* Action breakdown */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 10, color: C.textMuted }}>ACTION STATUS</div>
            {[
              { label: 'Total Recommended', value: actions.length,  color: C.accent },
              { label: 'Applied',           value: applied.length,  color: C.green  },
              { label: 'Pending',           value: actions.length - applied.length, color: C.amber },
            ].map(r => (
              <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 11, color: C.textMuted }}>{r.label}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: r.color }}>{r.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* JSON preview */}
        <div style={{ ...labelStyle, marginBottom: 8 }}>JSON STRUCTURE PREVIEW</div>
        <pre style={{
          fontSize:    10,
          color:       C.textMuted,
          lineHeight:  1.7,
          overflowX:   'auto',
          background:  '#070b12',
          borderRadius: 8,
          padding:     '14px',
          maxHeight:   320,
          overflowY:   'auto',
        }}>
          {JSON.stringify({
            meta:    report.meta,
            summary: report.summary,
          }, null, 2)}
        </pre>
      </div>

      <div style={{ textAlign: 'center' }}>
        <button onClick={downloadReport} disabled={generating} style={{ ...btnFillStyle, padding: '14px 40px', fontSize: 13, letterSpacing: '1px' }}>
          {generating ? '⏳ Generating Report…' : '⬇ DOWNLOAD FULL REPORT (JSON)'}
        </button>
        <div style={{ fontSize: 10, color: C.textDim, marginTop: 10 }}>
          Includes: meta · summary · all insights · all alerts · all actions · last 20 snapshots
        </div>
      </div>
    </div>
  );
}
