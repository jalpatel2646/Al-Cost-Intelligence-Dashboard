/**
 * Charts Components
 * All Recharts-based visualisations used on the Overview tab.
 */

import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { C, cardStyle, labelStyle } from '../utils/tokens.js';

const TT_STYLE = {
  background:   C.card,
  border:       `1px solid ${C.border}`,
  borderRadius: 8,
  fontSize:     11,
  color:        C.text,
};

// ── Cost over time ────────────────────────────────────────────────────────
export function CostChart({ data }) {
  return (
    <div style={cardStyle}>
      <div style={labelStyle}>OPERATIONAL COST / HR</div>
      <ResponsiveContainer width="100%" height={210}>
        <AreaChart data={data} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor={C.accent} stopOpacity={0.35} />
              <stop offset="100%" stopColor={C.accent} stopOpacity={0}    />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={C.gridLine} strokeDasharray="3 3" />
          <XAxis dataKey="timestamp" tick={{ fill: C.textDim, fontSize: 9 }}
            tickFormatter={v => typeof v === 'string' ? v.split('T')[1]?.slice(0,5) || v : v}
            interval="preserveStartEnd" />
          <YAxis tick={{ fill: C.textDim, fontSize: 9 }} tickFormatter={v => `$${v}`} />
          <Tooltip contentStyle={TT_STYLE} formatter={v => [`$${v}/hr`, 'Cost']} />
          <Area type="monotone" dataKey="cost" stroke={C.accent} fill="url(#costGrad)" strokeWidth={2} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Efficiency + Usage trend ──────────────────────────────────────────────
export function EfficiencyChart({ data }) {
  return (
    <div style={cardStyle}>
      <div style={labelStyle}>EFFICIENCY & USAGE TREND (%)</div>
      <ResponsiveContainer width="100%" height={210}>
        <LineChart data={data.slice(-20)} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
          <CartesianGrid stroke={C.gridLine} strokeDasharray="3 3" />
          <XAxis dataKey="timestamp" tick={{ fill: C.textDim, fontSize: 9 }}
            tickFormatter={v => typeof v === 'string' ? v.split('T')[1]?.slice(0,5) || v : v}
            interval="preserveStartEnd" />
          <YAxis tick={{ fill: C.textDim, fontSize: 9 }} domain={[0, 100]} />
          <Tooltip contentStyle={TT_STYLE} formatter={(v, n) => [`${v}%`, n]} />
          <Line type="monotone" dataKey="efficiency" stroke={C.green}  strokeWidth={2} dot={false} name="Efficiency" />
          <Line type="monotone" dataKey="usage"      stroke={C.amber}  strokeWidth={2} dot={false} name="Usage"      />
          {/* SLA threshold line */}
          <Line type="monotone" dataKey={() => 70} stroke={C.red} strokeWidth={1} strokeDasharray="4 4" dot={false} name="SLA Min" />
        </LineChart>
      </ResponsiveContainer>
      <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
        {[
          { color: C.green, label: 'Efficiency' },
          { color: C.amber, label: 'Usage' },
          { color: C.red,   label: 'SLA Threshold (70%)' },
        ].map(l => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: C.textMuted }}>
            <div style={{ width: 12, height: 2, background: l.color, borderRadius: 1 }} />
            {l.label}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Resource allocation pie ───────────────────────────────────────────────
export function ResourcePie({ snapshot }) {
  if (!snapshot) return <div style={{ ...cardStyle, display: 'flex', alignItems: 'center', justifyContent: 'center', height: 240 }}><span style={{ color: C.textDim }}>Waiting…</span></div>;

  const data = [
    { name: 'Used',    value: parseFloat(snapshot.usage?.toFixed(1)      || 0), color: C.accent  },
    { name: 'Idle',    value: parseFloat((100 - snapshot.usage).toFixed(1)), color: C.border  },
  ];

  return (
    <div style={cardStyle}>
      <div style={labelStyle}>RESOURCE ALLOCATION</div>
      <ResponsiveContainer width="100%" height={160}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="value">
            {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
          </Pie>
          <Tooltip contentStyle={TT_STYLE} formatter={v => [`${v}%`]} />
        </PieChart>
      </ResponsiveContainer>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 4 }}>
        {data.map(d => (
          <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: C.textMuted }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, display: 'inline-block' }} />
            {d.name}: <span style={{ color: C.text, fontWeight: 600 }}>{d.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Traffic + latency combined ────────────────────────────────────────────
export function TrafficChart({ data }) {
  return (
    <div style={cardStyle}>
      <div style={labelStyle}>TRAFFIC (req/min) & LATENCY (ms)</div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data.slice(-20)} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
          <CartesianGrid stroke={C.gridLine} strokeDasharray="3 3" />
          <XAxis dataKey="timestamp" tick={{ fill: C.textDim, fontSize: 9 }}
            tickFormatter={v => typeof v === 'string' ? v.split('T')[1]?.slice(0,5) || v : v}
            interval="preserveStartEnd" />
          <YAxis yAxisId="left"  tick={{ fill: C.textDim, fontSize: 9 }} />
          <YAxis yAxisId="right" orientation="right" tick={{ fill: C.textDim, fontSize: 9 }} />
          <Tooltip contentStyle={TT_STYLE} />
          <Bar  yAxisId="left"  dataKey="traffic" fill={C.purple + '88'} name="Traffic/min" radius={[2,2,0,0]} />
          <Line yAxisId="right" type="monotone" dataKey="latency" stroke={C.amber} strokeWidth={2} dot={false} name="Latency ms" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── CPU + Memory chart ────────────────────────────────────────────────────
export function SystemChart({ data }) {
  return (
    <div style={cardStyle}>
      <div style={labelStyle}>CPU & MEMORY USAGE (%)</div>
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={data.slice(-20)} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C.purple} stopOpacity={0.4} />
              <stop offset="100%" stopColor={C.purple} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C.pink} stopOpacity={0.4} />
              <stop offset="100%" stopColor={C.pink} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={C.gridLine} strokeDasharray="3 3" />
          <XAxis dataKey="timestamp" tick={{ fill: C.textDim, fontSize: 9 }}
            tickFormatter={v => typeof v === 'string' ? v.split('T')[1]?.slice(0,5) || v : v}
            interval="preserveStartEnd" />
          <YAxis tick={{ fill: C.textDim, fontSize: 9 }} domain={[0, 100]} />
          <Tooltip contentStyle={TT_STYLE} formatter={(v, n) => [`${v}%`, n]} />
          <Area type="monotone" dataKey="cpuUsage" stroke={C.purple} fill="url(#cpuGrad)" strokeWidth={2} dot={false} name="CPU" />
          <Area type="monotone" dataKey="memUsage" stroke={C.pink}   fill="url(#memGrad)" strokeWidth={2} dot={false} name="Memory" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
