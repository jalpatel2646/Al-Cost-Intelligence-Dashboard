/**
 * Data Simulator (Data Agent)
 * ────────────────────────────
 * Generates realistic operational telemetry snapshots.
 * Periodically injects anomalies to trigger the analysis pipeline.
 */

let globalTick = 0;

function generateSnapshot() {
  globalTick += 1;
  const tick = globalTick;

  // Inject anomalies on specific tick patterns
  const anomaly = tick % 13 === 0 || tick % 17 === 0;
  const base    = 400 + Math.sin(tick * 0.3) * 80;

  return {
    tick,
    timestamp:  new Date().toISOString(),
    cost:       parseFloat((base + (anomaly ? 350 : 0) + Math.random() * 60).toFixed(2)),
    usage:      parseFloat((anomaly ? 28 + Math.random() * 8 : 60 + Math.sin(tick * 0.5) * 25 + Math.random() * 10).toFixed(1)),
    efficiency: parseFloat((anomaly ? 44 + Math.random() * 12 : 75 + Math.sin(tick * 0.4) * 18 + Math.random() * 8).toFixed(1)),
    sla:        anomaly ? 'AT RISK' : tick % 7 === 0 ? 'WARNING' : 'HEALTHY',
    traffic:    parseFloat((1200 + Math.sin(tick * 0.2) * 300 + Math.random() * 100).toFixed(0)),
    latency:    parseFloat((anomaly ? 420 + Math.random() * 200 : 85 + Math.random() * 40).toFixed(0)),
    errorRate:  parseFloat((anomaly ? 4.2 + Math.random() * 3 : 0.2 + Math.random() * 0.5).toFixed(2)),
    memUsage:   parseFloat((anomaly ? 85 + Math.random() * 10 : 45 + Math.random() * 20).toFixed(1)),
    cpuUsage:   parseFloat((anomaly ? 88 + Math.random() * 8  : 40 + Math.sin(tick * 0.6) * 20 + Math.random() * 10).toFixed(1)),
    diskIO:     parseFloat((120 + Math.random() * 80).toFixed(0)),
    networkOut: parseFloat((50 + Math.random() * 30).toFixed(1)),
  };
}

function resetTick() { globalTick = 0; }
function getCurrentTick() { return globalTick; }

module.exports = { generateSnapshot, resetTick, getCurrentTick };
