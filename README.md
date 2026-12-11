# UIT-S3T Lab 5 — Pure Reducer Architecture, 60fps Telemetry Reels, Real-Time Chat & Agentic WebMCP

Full-stack implementation of **Lab 5 (Exercises 0.1–3.2, Sprints 1–3, and Homeworks 1–3)** built on **React 19 + Vite + Tailwind CSS v4 + Express 5 + Mongoose 8 + Pusher + Firebase v11 Modular SDK + W3C WebMCP**.

## Assignment Coverage
1. **Sprint 1 & Foundation (`EvidenceGrid.jsx`, `AppProvider.jsx`)**: Pure `useReducer` + Split Context (`AppStateContext`, `AppDispatchContext`, `AppThemeContext` so `ThemeToggle` has **0 re-renders** on page shift), Zero-`useEffect` derived filtering & pagination, `AbortController`, CSS `@container` layout.
2. **Homework 1 (`#JusticeForHimassTanVuu` Telemetry Reels)**: `100dvh` scroll-snap vertical reels, `object-fit: cover`, `IntersectionObserver({ threshold: 0.75 })` with guarded `video.play().catch()`, GPU `translate3d` CSS marquee + `prefers-reduced-motion`, `RecoilTelemetryHud` (`NOMINAL` / `MARGINAL` / `DESYNC`), Mongoose 8 `AppealSignature` compound unique index `{ reelId, voterHash }` + idempotent atomic `$inc` returning HTTP `409 Conflict` on `E11000`.
3. **Homework 2 (Agentic WebMCP Evidence & Chat Copilot)**: 5 typed W3C WebMCP tools (`searchEvidenceClips`, `queryEvidenceTelemetry`, `compareBanTimeline`, `draftCommunityAppeal`, `sendSupportMessage`) guarded by `'modelContext' in navigator`, torn down via `unregisterTool()`, strict Zod schemas + prompt-injection defense, mandatory `client.requestUserInteraction()` Human-in-the-Loop consent gate, plus `/public/llms.txt` and `/public/robots.txt`.
4. **Homework 3 (Multi-Room Real-Time Chat & Production Deploy)**: Dual rooms (`Community Appeal Hub` & `Hẹn Hò Nhưng Không Yêu — Khiem & Huong Giang`), leak-free `useRealtimeRoom` (`[roomId, dispatch]` only + `unbind_all` / `unsubscribe` / `disconnect`), MongoDB Change Streams -> Pusher fanout with error recovery, Firebase v10+ Modular Google OAuth + Express 5 `verifyFirebaseToken` HTTP `401` guard, CSS `@container` 600px drawer (`aria-expanded`), WCAG 2.2 AA (`>= 44×44px` targets, `>= 4.5:1` contrast, `aria-live="polite"`).

## Governance Documents
- [AI_FAILURE_AUDIT.md](./AI_FAILURE_AUDIT.md) — 15% grade hallucination audit log
- [project-rules.md](./project-rules.md) — S3T engineering & security guardrails
- [TASK_DECOMPOSITION.md](./TASK_DECOMPOSITION.md) — Full milestone & acceptance tracker
- [.env.example](./.env.example) — Documented runtime keys (`.env` is strictly gitignored)
- [public/llms.txt](./public/llms.txt) & [public/robots.txt](./public/robots.txt) — Agent discovery & governance

## Quick Start

### 1. Configure Environment Variables (NEVER commit `.env`!)
```bash
cp .env.example .env
```
Fill in:
- `MONGODB_URI`: **MongoDB Atlas M0** URI (built-in Replica Set for Change Streams!) **OR** local Replica Set URI `mongodb://127.0.0.1:27017/uits3t_lab5?replicaSet=rs0`.
- `PUSHER_*` & `VITE_PUSHER_*`: from [Pusher Channels](https://dashboard.pusher.com/).
- `FIREBASE_*` & `VITE_FIREBASE_*`: from [Firebase Console](https://console.firebase.google.com/) (Enable Google Sign-In + generate Service Account key).

### 2. Enable MongoDB Replica Set (Required for Change Streams)
- **Option A (Recommended for HW3 Deploy)**: Create a free **MongoDB Atlas M0** cluster (already a 3-node Replica Set) and paste the connection string into `MONGODB_URI`.
- **Option B (Local Docker)**: Start Docker Desktop, then run:
  ```bash
  docker compose up -d
  ```
- **Option C (Local Homebrew `mongod`)**: Add `replication:\n  replSetName: "rs0"` to `/opt/homebrew/etc/mongod.conf`, restart `brew services restart mongodb-community`, and run `mongosh --eval "rs.initiate()"`.

### 3. Seed & Run Development Servers
```bash
npm install
npm run seed
npm run dev
```
- Frontend: `http://localhost:5173`
- Express 5 API: `http://localhost:5000/api/v2/health`

### 4. Verify Quality Gates
```bash
npm run audit:rules   # Verifies zero banned packages, zero tracked secrets, zero WS leak anti-patterns
npm test              # Runs architecture, WebSocket hygiene, WebMCP consent & Express 5/Mongoose 8 tests
npm run build         # Production Vite bundle check
```

## Production Deployment (Homework 3)
1. **Backend (Render)**: Connect this repo using `render.yaml` and set secret env vars (`MONGODB_URI`, `PUSHER_*`, `FIREBASE_*`, `CLIENT_ORIGIN`).
2. **Frontend (Vercel)**: Connect this repo using `vercel.json` and set public `VITE_*` env vars (`VITE_API_BASE_URL` pointing to your Render URL, `VITE_PUSHER_*`, `VITE_FIREBASE_*`).
