# 🤖 CIQ — AI Cost Intelligence & Autonomous Action Dashboard

A production-grade full-stack SaaS dashboard that monitors operational data in real-time, detects cost inefficiencies using a 4-agent AI pipeline, and automatically suggests or triggers corrective actions.

---

## 📁 Project Structure

```
ciq-app/
├── package.json              ← Root convenience scripts
├── README.md
│
├── backend/                  ← Node.js + Express + MongoDB
│   ├── server.js             ← Express entry point
│   ├── .env                  ← Environment variables
│   ├── package.json
│   ├── models/
│   │   ├── User.js           ← Mongoose User schema (bcrypt passwords)
│   │   ├── Alert.js          ← Mongoose Alert schema
│   │   ├── Action.js         ← Mongoose Action schema
│   │   └── Snapshot.js       ← Mongoose Snapshot schema
│   ├── controllers/
│   │   ├── authController.js    ← Register / login / getMe
│   │   ├── dataController.js    ← Snapshot, history, analyze
│   │   ├── alertController.js   ← CRUD + dismiss
│   │   ├── actionController.js  ← CRUD + apply
│   │   └── reportController.js  ← Full report generation
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dataRoutes.js
│   │   ├── alertRoutes.js
│   │   ├── actionRoutes.js
│   │   └── reportRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js    ← JWT verification
│   │   └── errorHandler.js     ← Global error handler
│   └── utils/
│       ├── analysisEngine.js   ← 6-rule AI detection engine
│       ├── decisionEngine.js   ← Insight → action mapper
│       ├── dataSimulator.js    ← Telemetry generator (Data Agent)
│       └── generateToken.js    ← JWT helper
│
└── frontend/                 ← React + Vite + Recharts
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── App.jsx            ← Root component
        ├── main.jsx           ← React DOM entry
        ├── index.css          ← Global animations
        ├── hooks/
        │   ├── useAuth.jsx    ← Auth context + provider
        │   └── useDashboard.js← Real-time polling loop
        ├── utils/
        │   ├── tokens.js      ← Design tokens (colors, styles)
        │   ├── api.js         ← Axios API client
        │   └── aiEngine.js    ← Client-side AI fallback
        ├── components/
        │   ├── UI.jsx         ← LiveDot, MetricCard, AgentPipeline, etc.
        │   ├── AlertCard.jsx  ← Alert with severity glow + dismiss
        │   ├── ActionCard.jsx ← Action with AUTO-FIX + before/after
        │   └── Charts.jsx     ← All Recharts visualisations
        └── pages/
            ├── AuthPage.jsx       ← Login / Register
            ├── DashboardPage.jsx  ← Header + tab router
            ├── OverviewTab.jsx    ← Metrics + charts
            ├── AlertsTab.jsx      ← Alert management
            ├── ActionsTab.jsx     ← Autonomous actions
            ├── AgentsTab.jsx      ← Agent pipeline view
            ├── InsightsTab.jsx    ← AI insights + raw snapshot
            └── ReportTab.jsx      ← Report generation + download
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+**
- **MongoDB** (local or Atlas) — optional, app works in mock mode without it

### 1. Install Dependencies

```bash
cd ciq-app

# Install backend
cd backend && npm install && cd ..

# Install frontend
cd frontend && npm install && cd ..
```

### 2. Configure Environment

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ciq_dashboard
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

> **No MongoDB?** The backend gracefully falls back to in-memory storage.
> The frontend also has a full client-side AI fallback if the backend is offline.

### 3. Start Backend

```bash
cd backend
npm run dev       # with nodemon (auto-reload)
# or
npm start         # production
```

Server starts at **http://localhost:5000**

### 4. Start Frontend

```bash
cd frontend
npm run dev
```

App opens at **http://localhost:5173**

### 5. Login

- Click **"⚡ Quick Demo Access"** for instant access
- Or register a new account with any email/password

---

## 🏗️ Architecture

### Multi-Agent AI Pipeline

```
┌─────────────┐    ┌──────────────────┐    ┌─────────────────┐    ┌──────────────────┐
│  DATA AGENT  │───▶│ ANALYSIS AGENT   │───▶│ DECISION AGENT  │───▶│ EXECUTION AGENT  │
│             │    │                  │    │                 │    │                  │
│ Polls every │    │ 6-rule detection │    │ Maps insights → │    │ Applies AUTO-FIX │
│ 2.5 seconds │    │ engine           │    │ scored actions  │    │ tracks impact    │
└─────────────┘    └──────────────────┘    └─────────────────┘    └──────────────────┘
```

### Detection Rules (Analysis Agent)

| Rule | Trigger | Severity |
|------|---------|----------|
| Cost Spike | Cost > 30% above 5-period baseline | HIGH |
| Idle Waste | Resource idle > 30% | MEDIUM/HIGH |
| SLA Risk | Machine efficiency < 70% | MEDIUM/HIGH |
| Vendor Issue | High cost + moderate usage | INSIGHT only |
| High Latency | Latency > 300ms | MEDIUM/HIGH |
| Error Surge | Error rate > 2% | MEDIUM/HIGH |

### Action Types (Decision Agent)

| Insight | Action | Risk |
|---------|--------|------|
| Idle Waste | Auto-Scale Down Resources | LOW |
| Cost Spike | Restart Anomalous Services | MEDIUM |
| SLA Risk | Failover to Backup Cluster | LOW |
| Vendor Issue | Switch to Spot Instances | MEDIUM |
| High Latency | Enable Response Caching | LOW |
| Error Surge | Roll Back to Stable Build | MEDIUM |

---

## 🔌 REST API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login + receive JWT |
| GET | `/api/auth/me` | ✅ | Get current user |
| GET | `/api/data/snapshot` | ✅ | Latest telemetry snapshot |
| GET | `/api/data/history` | ✅ | Historical snapshots |
| POST | `/api/data/analyze` | ✅ | Full pipeline: snapshot + analysis + actions |
| GET | `/api/alerts` | ✅ | List active alerts |
| POST | `/api/alerts` | ✅ | Create alert |
| PATCH | `/api/alerts/:id/dismiss` | ✅ | Dismiss alert |
| DELETE | `/api/alerts` | ✅ | Clear all alerts |
| GET | `/api/actions` | ✅ | List actions |
| POST | `/api/actions` | ✅ | Create action |
| PATCH | `/api/actions/:id/apply` | ✅ | Apply action |
| GET | `/api/report` | ✅ | Generate full report |
| GET | `/api/health` | ❌ | Health check |

---

## 🎨 UI Theme

| Token | Value |
|-------|-------|
| Background | `#080c14` |
| Cards | `#0d1420` |
| Accent (Cyan) | `#00d4ff` |
| Success | `#00ff88` |
| Danger | `#ff4757` |
| Warning | `#ffa502` |
| Purple | `#7c5cfc` |
| Font | JetBrains Mono |

---

## 📊 Dashboard Tabs

| Tab | Contents |
|-----|----------|
| **Overview** | 5 metric cards + 5 live charts (cost, efficiency, usage pie, traffic, CPU/mem) |
| **Alerts** | Real-time severity-grouped alerts, glow pulse, Web Audio tones, dismiss controls |
| **Actions** | AUTO-FIX buttons, confidence bars, before/after cost impact, savings counter |
| **Agents** | Live pipeline visual, per-agent capability list and live stats |
| **Insights** | Confidence-scored AI insights, classification guide, raw snapshot viewer |
| **Report** | Full report preview, one-click JSON download with savings projections |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Recharts, Axios |
| Backend | Node.js, Express 4 |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Styling | Inline CSS with design token system |
| Font | JetBrains Mono (Google Fonts) |

---

## 📄 License

MIT — free for personal and commercial use.
