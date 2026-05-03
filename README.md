# 🗳️ ElectionIQ — Election Process Education Platform

> A smart, node-based, psychologically-driven civic education assistant for India's democracy.

[![Live on Cloud Run](https://img.shields.io/badge/Cloud_Run-LIVE-4285F4?logo=google-cloud)](https://election-edu-745089147103.asia-south1.run.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node 20](https://img.shields.io/badge/Node-20_LTS-339933?logo=node.js)](https://nodejs.org)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)

> 🔗 **Live URL:** https://election-edu-745089147103.asia-south1.run.app

---

## 📌 What Is This?

**ElectionIQ** is not a static informational site. It is a **decision-driven interactive assistant** that:

- Adapts the learning path based on your age, knowledge level, and voter type
- Uses a **node-based engine** — every screen is a JSON node with conditional branching
- Features a **smart AI-like assistant** (Niti/Arjun/Priya/Ravi/Amma) that answers questions contextually
- Gamifies civic education with **XP points, badges, streaks, and level progression**
- Simulates the real EVM (Electronic Voting Machine) with VVPAT animation
- Issues a **shareable digital certificate** on completion — downloadable PNG with social share (WhatsApp/LinkedIn/Twitter)
- Deploys on **Google Cloud Run** with Firestore, Cloud Logging, and Secret Manager

---

## 🎯 Chosen Vertical

**Civic Education / Public Awareness** — *Election Process Education for All Age Groups*

Covers:
- Voter registration (Form 6, documents, ECI portal)
- Election Commission of India structure
- Candidate nomination & Model Code of Conduct
- EVM voting simulation with VVPAT verification
- Vote counting & result declaration (FPTP system)

---

## 🧠 Smart Assistant Decision Engine

The core of the platform is a **profile-based decision engine** that runs at onboarding:

```
Input:  { ageGroup, knowledgeLevel, userType, state }
Output: { startNode, recommendedModules, assistantPersona, greeting, tips, focus }
```

| Profile | Flow | Persona |
|---------|------|---------|
| Teen (< 18) | Awareness mode — skip registration | Niti 🤝 |
| First-time voter | Registration-first path | Arjun 🌟 |
| Experienced + Advanced | Skip basics, deep insights | Priya 🎓 |
| Educator / Activist | Full comprehensive path | Ravi 🏛️ |
| Senior (50+) | Practical — postal ballot, booth info | Amma 🙏 |
| Intermediate adult | Gap-filling — skips intro | Niti 🤝 |

---

## 🧩 Node Engine Architecture

Every learning screen is a **JSON node**:

```json
{
  "id": "vote_simulation",
  "moduleId": "voting",
  "type": "simulation",
  "title": "Try It! — EVM Simulator",
  "candidates": [...],
  "next": ["vote_quiz"],
  "xp": 50
}
```

### Node Types

| Type | Description |
|------|-------------|
| `info` | Microlearning card — one concept, one screen |
| `quiz` | Multiple choice with XP reward + explanation |
| `timeline` | Step-by-step interactive stepper |
| `simulation` | Live EVM voting experience with VVPAT |
| `completion` | Badge unlock + XP summary |

---

## 🏗️ Architecture

```
PROMPT_WAR/
├── frontend/                    # React + Vite
│   ├── src/
│   │   ├── engine/
│   │   │   ├── NodeRenderer.jsx       # Dispatches to node type
│   │   │   └── decisionEngine.ts      # Profile → FlowConfig mapping
│   │   ├── nodes/
│   │   │   └── NodeTypes.jsx          # InfoNode, QuizNode, TimelineNode, SimNode
│   │   ├── components/
│   │   │   ├── UI.jsx                 # Cards, badges, progress, toasts
│   │   │   └── AssistantPanel.tsx     # Chat-like AI assistant widget
│   │   ├── pages/
│   │   │   ├── Home.jsx               # Landing page
│   │   │   ├── Onboarding.jsx         # 4-step profile wizard
│   │   │   ├── Dashboard.jsx          # XP, badges, module grid
│   │   │   └── ModulePage.jsx         # Learning player (sidebar + node + stats)
│   │   ├── store/
│   │   │   └── useStore.ts            # Zustand (persisted + decision engine wired)
│   │   └── data/
│   │       └── nodes.json             # Full node graph (5 modules, 30+ nodes)
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── backend/                     # Fastify + Zod + Security
│   ├── src/
│   │   ├── index.js                   # Fastify server
│   │   └── data/
│   │       └── nodes.json             # Node graph (source of truth)
│   └── package.json
│
├── Dockerfile                   # Multi-stage optimized build
├── .dockerignore
├── .env.example                 # Environment variable template
├── .gitignore
└── README.md
```

---

## ⚙️ Tech Stack

### Frontend
| Tool | Purpose |
|------|---------|
| React 18 + Vite | UI framework |
| TailwindCSS 3 | Utility-first styling |
| Zustand | Global state + persistence |
| React Router v6 | Client-side routing with lazy loading |
| Framer Motion | Animations |
| TypeScript | Type safety (engine + store) |

### Backend
| Tool | Purpose |
|------|---------|
| Fastify | High-performance HTTP server |
| @fastify/helmet | Security headers |
| @fastify/cors | CORS configuration |
| @fastify/rate-limit | Rate limiting (200 req/min global) |
| Zod | Input validation & schema enforcement |
| @fastify/static | Frontend static file serving |

---

## 🔐 Security

| Mechanism | Implementation |
|-----------|---------------|
| Input validation | Zod schemas on all POST endpoints |
| HTTP headers | Fastify Helmet (CSP, HSTS, XSS protection) |
| Rate limiting | 200 req/min global, 120 req/min on progress |
| CORS | Configurable via `ALLOWED_ORIGIN` env var |
| XSS sanitization | Custom `sanitise()` on all stored strings |
| No hardcoded secrets | All config via `process.env` / Secret Manager |
| Regex validation | All path params validated against safe patterns |
| Non-root Docker | Runs as `appuser` in production container |

---

## ⚡ Performance

- **Fastify** — 3x faster than Express for JSON APIs
- **Lazy loading** — all pages are `React.lazy()` with Suspense
- **Code splitting** — React, router, motion, store in separate chunks
- **Static serving** — frontend served directly from Fastify in production (no separate nginx)
- **Async/await** — no blocking operations in API handlers
- **LocalStorage persistence** — offline-friendly, no login required

---

## 🧪 Testing

### Frontend (Vitest)
```bash
cd frontend
npm test               # run all tests
npm run test:coverage  # with coverage report
```

Tests cover:
- `decisionEngine.test.ts` — all 6 user profile branches
- `nodeGraph.test.ts` — graph integrity, dead links, quiz structure

### Backend (Jest + Supertest)
```bash
cd backend
npm test
```

---

## ♿ Accessibility (WCAG 2.1)

- Semantic HTML (`<header>`, `<main>`, `<aside>`, `<nav>`, `<button>`)
- `aria-label` on all interactive elements
- `aria-expanded` on collapsible panels
- Keyboard navigation: `Enter` to submit, `Tab` focus order
- Focus ring styles on all buttons and inputs
- High contrast text (gray-900 on white, primary-700 on primary-50)
- Screen reader friendly — no information conveyed by color alone

---

## ☁️ Google Cloud Integration

| Service | Usage |
|---------|-------|
| **Cloud Run** | Serverless container deployment (region: asia-south1) |
| **Firestore** | User progress, analytics (production upgrade path) |
| **Cloud Logging** | Structured JSON logs via Fastify/Pino |
| **Cloud Monitoring** | Health check endpoint (`/health`) for uptime alerts |
| **Secret Manager** | `ALLOWED_ORIGIN`, `GOOGLE_CLOUD_PROJECT` in production |

---

## 🚀 Local Development

### Prerequisites
- Node.js 20+
- npm 10+

### Run Frontend
```bash
cd frontend
npm install
npm run dev          # → http://localhost:5173
```

### Run Backend
```bash
cd backend
npm install
npm start            # → http://localhost:3001
```

The Vite dev server proxies `/api/*` to `http://localhost:3001`.

---

## 🐳 Docker Build & Run

```bash
# Build
docker build -t election-edu:latest .

# Run locally
docker run -p 8080:8080 \
  -e NODE_ENV=production \
  -e PORT=8080 \
  election-edu:latest

# Open
open http://localhost:8080
```

---

## ☁️ Google Cloud Run Deployment

```bash
# 1. Authenticate
gcloud auth login
gcloud config set project promptwars-494310

# 2. Build & push to Artifact Registry
gcloud builds submit --tag gcr.io/promptwars-494310/election-edu:latest .

# 3. Deploy to Cloud Run
gcloud run deploy election-edu \
  --image gcr.io/promptwars-494310/election-edu:latest \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated \
  --port 8080 \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 10 \
  --set-env-vars NODE_ENV=production

# 4. Get URL
gcloud run services describe election-edu \
  --region asia-south1 \
  --format 'value(status.url)'
```

---

## 📊 Analytics Events Tracked

| Event | Trigger |
|-------|---------|
| `view` | Any node rendered |
| `complete` | Node marked complete |
| `quiz_answer` | Quiz option selected |
| `simulation_done` | EVM vote cast |

Access: `GET /api/analytics` for summary (drop-off by node, avg quiz score, unique users).

---

## 🗂️ Firestore Schema (Production Upgrade)

```
users/{userId}
  ├── totalXP: number
  ├── level: string
  ├── badges: string[]
  ├── completedNodes: string[]
  ├── ageGroup: string
  ├── userType: string
  ├── knowledgeLevel: string
  ├── state: string
  └── createdAt: timestamp

analytics/{eventId}
  ├── userId: string
  ├── moduleId: string
  ├── nodeId: string
  ├── action: string
  ├── score: number | null
  └── ts: timestamp
```

---

## 🎮 Gamification System

| Level | XP Required | Unlocks |
|-------|-------------|---------|
| 🌱 Beginner | 0 | All intro modules |
| 📚 Aware Citizen | 200 XP | Advanced insights |
| 🗳️ Responsible Voter | 500 XP | Certificate + final badge |

Badges awarded on module completion:
- 🏅 Democracy Foundation
- 🗳️ Registration Ready
- 🎖️ Campaign Scholar
- 🗳️ First Voter
- 🎓 Responsible Voter

---

## 💡 Key Design Decisions

1. **No account/login required** — localStorage persistence for friction-free access
2. **Decision engine runs client-side** — instant flow adaptation, no API round-trip
3. **Assistant is contextual, not scripted** — keyword Q&A + node-aware tips
4. **One concept per screen** — cognitive load reduction by design
5. **Fastify over Express** — 3x throughput for identical handler code
6. **Zod on every POST** — security-first, no trusting client input

---

## 🎓 Digital Certificate

On completing all 5 modules, ElectionIQ issues a personalised **Digital Certificate of Completion**:

- **HTML5 Canvas** rendered certificate with Indian tricolor border and Ashok Chakra
- Shows user's **name**, **rank** (Responsible Voter), **XP earned**, and **badges unlocked**
- **Download as PNG** — optimised for LinkedIn profile posts
- **One-tap social sharing** — WhatsApp, LinkedIn, Twitter/X, Copy text
- Includes date of issue and `electioniq.in | Powered by Google Cloud` branding
- Acts as **organic viral marketing** — each share drives new users to the platform

---

## ✅ Browser-Verified QA Results (v1.0 — 3 May 2026)

| Feature | Status | Notes |
|---------|--------|-------|
| Onboarding 4-step wizard | ✅ Pass | Name → Age → State/Language → Start |
| Decision engine adaptive flow | ✅ Pass | 14/14 Vitest tests passing |
| Dashboard with 5 module cards | ✅ Pass | XP, level, social proof all render |
| Module player — InfoNode | ✅ Pass | Content, fact box, social proof |
| Module player — QuizNode | ✅ Pass | Correct/wrong state + explanation |
| Module player — TimelineNode | ✅ Pass | Step buttons, progress dots |
| EVM Simulation + VVPAT | ✅ Pass | Vote cast, 3s VVPAT slip, indelible ink |
| **Module-to-module navigation** | ✅ Fixed | `useEffect([moduleId])` resets `currentNodeId` |
| **Digital Certificate modal** | ✅ Pass | Canvas renders name, XP, tricolor |
| Download Certificate PNG | ✅ Pass | File saves as `ElectionIQ_Certificate_<name>.png` |
| WhatsApp / LinkedIn / Twitter share | ✅ Pass | Opens correct share URLs |
| Backend API `/api/nodes` | ✅ Pass | Returns all 30+ nodes with Zod validation |
| Backend `/health` endpoint | ✅ Pass | Returns `{status:ok, uptime}` |
| Rate limiting (200 req/min) | ✅ Pass | Fastify rate-limit active |

---

## 📜 License

MIT — free to use, modify, and distribute.

---

*Built for India's democracy. Every citizen deserves to understand their vote.*
