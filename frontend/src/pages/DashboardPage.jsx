/**
 * Dashboard Page
 * Top-level layout: sticky header, tab navigation, and tab content routing.
 */

import { useState } from 'react';
import { useAuth }        from '../hooks/useAuth.jsx';
import { useDashboard }   from '../hooks/useDashboard.js';
import { C, btnStyle, btnFillStyle, tagStyle } from '../utils/tokens.js';
import { LiveDot, Spinner } from '../components/UI.jsx';

import { OverviewTab }  from './OverviewTab.jsx';
import { AlertsTab }    from './AlertsTab.jsx';
import { ActionsTab }   from './ActionsTab.jsx';
import { AgentsTab }    from './AgentsTab.jsx';
import { InsightsTab }  from './InsightsTab.jsx';
import { ReportTab }    from './ReportTab.jsx';

const TABS = [
  { id: 'overview',  label: '📊 Overview'  },
  { id: 'alerts',    label: '🚨 Alerts'    },
  { id: 'actions',   label: '⚡ Actions'   },
  { id: 'agents',    label: '🧠 Agents'    },
  { id: 'insights',  label: '💡 Insights'  },
  { id: 'report',    label: '📁 Report'    },
];

export function DashboardPage() {
  const { user, logout }                     = useAuth();
  const [activeTab, setActiveTab]            = useState('overview');
  const {
    snapshot, history, alerts, actions, insights,
    activeAgent, tick, totalSaved, backendOnline,
    dismissAlert, clearAllAlerts, applyAction,
  } = useDashboard();

  const highAlerts = alerts.filter(a => a.severity === 'high').length;

  return (
    <div style={{ minHeight: '100vh', background: C.bg, fontFamily: "'JetBrains Mono', monospace", color: C.text }}>

      {/* ── Sticky Header ─────────────────────────────────────────────── */}
      <header style={{
        background:   '#0a0f1e',
        borderBottom: `1px solid ${C.border}`,
        padding:      '0 24px',
        height:       58,
        display:      'flex',
        alignItems:   'center',
        justifyContent: 'space-between',
        position:     'sticky',
        top:          0,
        zIndex:       200,
        gap:          16,
      }}>
        {/* Left: Logo + status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div>
            <span style={{ fontSize: 20, fontWeight: 800, color: C.accent, letterSpacing: '3px' }}>CIQ</span>
            <span style={{ fontSize: 9, color: C.textMuted, letterSpacing: '2px', marginLeft: 8 }}>COST INTELLIGENCE</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
            <LiveDot color={C.green} />
            <span style={{ color: C.green }}>LIVE</span>
          </div>
          <div style={{ fontSize: 10, color: C.textDim }}>tick #{tick}</div>
          <div style={{ ...tagStyle(backendOnline ? C.green : C.amber), fontSize: 9 }}>
            {backendOnline ? '🔗 API Connected' : '⚡ Mock Mode'}
          </div>
        </div>

        {/* Right: alerts count, user, export, logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {highAlerts > 0 && (
            <div style={{
              padding:    '4px 10px',
              background: C.red + '22',
              border:     `1px solid ${C.red}66`,
              borderRadius: 6,
              fontSize:   11,
              color:      C.red,
              animation:  'pulse 1.5s ease infinite',
              cursor:     'pointer',
            }} onClick={() => setActiveTab('alerts')}>
              🔴 {highAlerts} CRITICAL
            </div>
          )}
          {alerts.length > 0 && highAlerts === 0 && (
            <div style={{ padding: '4px 10px', background: C.accentDim, border: `1px solid ${C.accent}44`, borderRadius: 6, fontSize: 11, color: C.accent, cursor: 'pointer' }}
              onClick={() => setActiveTab('alerts')}>
              🔔 {alerts.length} alerts
            </div>
          )}
          {totalSaved > 0 && (
            <div style={{ padding: '4px 10px', background: C.greenDim, border: `1px solid ${C.green}44`, borderRadius: 6, fontSize: 11, color: C.green }}>
              💰 ${totalSaved.toFixed(0)}/hr saved
            </div>
          )}
          <div style={{ fontSize: 11, color: C.textMuted, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.name}
          </div>
          <button onClick={() => setActiveTab('report')} style={{ ...btnStyle, fontSize: 11 }}>📁 Export</button>
          <button onClick={logout} style={{ ...btnStyle, fontSize: 11, borderColor: C.border, color: C.textMuted }}>Sign Out</button>
        </div>
      </header>

      <div style={{ padding: '24px', maxWidth: 1440, margin: '0 auto' }}>

        {/* ── Tab Bar ──────────────────────────────────────────────────── */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: '#070b12', padding: '5px', borderRadius: 12, width: 'fit-content', flexWrap: 'wrap' }}>
          {TABS.map(t => {
            const isActive = activeTab === t.id;
            // Badge counts
            let badge = null;
            if (t.id === 'alerts'  && alerts.length  > 0) badge = alerts.length;
            if (t.id === 'actions' && actions.filter(a => !a.applied).length > 0) badge = actions.filter(a => !a.applied).length;
            return (
              <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
                padding:    '8px 16px',
                border:     'none',
                borderRadius: 8,
                background: isActive ? C.accent : 'transparent',
                color:      isActive ? C.bg : C.textMuted,
                fontFamily: 'inherit',
                fontSize:   11,
                fontWeight: 700,
                letterSpacing: '0.5px',
                transition: 'all 0.2s',
                position:   'relative',
              }}>
                {t.label}
                {badge && !isActive && (
                  <span style={{
                    position:   'absolute',
                    top:        2, right: 2,
                    background: t.id === 'alerts' && highAlerts > 0 ? C.red : C.amber,
                    color:      '#fff',
                    borderRadius: '50%',
                    width:      16, height: 16,
                    fontSize:   9,
                    fontWeight: 700,
                    display:    'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>{badge > 9 ? '9+' : badge}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Tab Content ──────────────────────────────────────────────── */}
        {activeTab === 'overview' && <OverviewTab snapshot={snapshot} history={history} />}
        {activeTab === 'alerts'   && <AlertsTab alerts={alerts} onDismiss={dismissAlert} onClearAll={clearAllAlerts} />}
        {activeTab === 'actions'  && <ActionsTab actions={actions} onApply={applyAction} totalSaved={totalSaved} />}
        {activeTab === 'agents'   && <AgentsTab  activeAgent={activeAgent} tick={tick} insights={insights} alerts={alerts} actions={actions} />}
        {activeTab === 'insights' && <InsightsTab insights={insights} snapshot={snapshot} />}
        {activeTab === 'report'   && <ReportTab snapshot={snapshot} alerts={alerts} actions={actions} insights={insights} history={history} user={user} />}
      </div>
    </div>
  );
}
