/**
 * useDashboard Hook
 * Manages all real-time state: data polling, analysis, alerts, actions.
 * Tries the backend API first, falls back to the client-side AI engine.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { dataAPI } from '../utils/api';
import { generateSnapshot, runAnalysis, runDecisions } from '../utils/aiEngine';

const POLL_INTERVAL = 2500; // ms
const AGENT_CYCLE   = ['data', 'analysis', 'decision', 'execution'];
const HISTORY_MAX   = 40;

export function useDashboard() {
  const [snapshot,      setSnapshot]      = useState(null);
  const [history,       setHistory]       = useState([]);
  const [alerts,        setAlerts]        = useState([]);
  const [actions,       setActions]       = useState([]);
  const [insights,      setInsights]      = useState([]);
  const [activeAgent,   setActiveAgent]   = useState('data');
  const [tick,          setTick]          = useState(0);
  const [totalSaved,    setTotalSaved]    = useState(0);
  const [backendOnline, setBackendOnline] = useState(false);

  const tickRef       = useRef(0);
  const historyRef    = useRef([]);

  // ── Main polling loop ────────────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(async () => {
      tickRef.current += 1;
      const t = tickRef.current;
      setTick(t);
      setActiveAgent(AGENT_CYCLE[t % 4]);

      let snap, newAlerts, newInsights, newActions;

      try {
        // Try backend first
        const res = await dataAPI.analyze();
        setBackendOnline(true);
        snap        = res.data.snapshot;
        newAlerts   = res.data.alerts   || [];
        newInsights = res.data.insights || [];
        newActions  = res.data.actions  || [];
      } catch (_err) {
        // Fallback: client-side AI engine
        setBackendOnline(false);
        snap = generateSnapshot();
        const result = runAnalysis(snap, historyRef.current);
        newAlerts    = result.alerts;
        newInsights  = result.insights;
        newActions   = runDecisions(result.insights, snap);
      }

      setSnapshot(snap);

      // Update history ring buffer
      historyRef.current = [...historyRef.current.slice(-(HISTORY_MAX - 1)), snap];
      setHistory([...historyRef.current]);

      // Sound alert for high-severity issues
      if (newAlerts.some(a => a.severity === 'high')) {
        playAlertTone();
      }

      if (newAlerts.length) {
        setAlerts(prev => {
          const merged = [...newAlerts, ...prev];
          // Deduplicate by rule + minute
          const seen = new Set();
          return merged
            .filter(a => {
              const key = `${a.rule || a.title}_${new Date().getMinutes()}`;
              if (seen.has(key)) return false;
              seen.add(key);
              return true;
            })
            .slice(0, 20);
        });
      }

      if (newInsights.length) setInsights(newInsights);

      if (newActions.length) {
        setActions(prev => {
          const unapplied = prev.filter(a => a.applied);
          return [...newActions, ...unapplied].slice(0, 10);
        });
      }
    }, POLL_INTERVAL);

    return () => clearInterval(interval);
  }, []);

  // ── Alert dismiss ─────────────────────────────────────────────────────
  const dismissAlert = useCallback((id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  }, []);

  const clearAllAlerts = useCallback(() => setAlerts([]), []);

  // ── Action apply ──────────────────────────────────────────────────────
  const applyAction = useCallback((id) => {
    setActions(prev =>
      prev.map(a => {
        if (a.id !== id) return a;
        const saving = Math.max(0, (a.beforeCost || 0) - (a.afterCost || 0));
        setTotalSaved(s => s + saving);
        return { ...a, applied: true, appliedAt: new Date().toISOString() };
      })
    );
  }, []);

  return {
    snapshot, history, alerts, actions, insights,
    activeAgent, tick, totalSaved, backendOnline,
    dismissAlert, clearAllAlerts, applyAction,
  };
}

// ── Web Audio alert tone ──────────────────────────────────────────────────
function playAlertTone() {
  try {
    const ctx  = new (window.AudioContext || window.webkitAudioContext)();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch (_) {}
}
