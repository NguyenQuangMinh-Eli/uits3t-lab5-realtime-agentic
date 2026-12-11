# Lab 5 Task Decomposition & Acceptance Tracker (`TASK_DECOMPOSITION.md`)

**Repository**: `uits3t-lab5-realtime-agentic`  
**Course**: Advanced Web Application Development — UIT-VNUHCM (S3T)  
**Scope**: Exercises 0.1–3.2, In-Class Sprints 1–3, Take-Home Homeworks 1–3, Governance & Verification

---

## Milestone 0: Governance, Repo Setup & Deprecation Guardrails
- [x] Initialize Git repository with strict `.gitignore` blocking `.env*` and private keys (-20 pts guard).
- [x] Document all required client (`VITE_*`) and server environment variables in `.env.example`.
- [x] Author `project-rules.md`, `TASK_DECOMPOSITION.md`, `public/llms.txt`, `public/robots.txt`, and `AI_FAILURE_AUDIT.md`.
- [x] Configure Vite + React 19 + Tailwind CSS v4 + `lucide-react` + Express 5 + Mongoose 8 + Firebase v11 Modular SDK + `pusher-js` + `zod`.
- [x] Add automated rules audit script (`npm run audit:rules`) confirming zero banned packages and zero leaked secrets.

---

## Block 1–2: Exercises 0.1–0.2 & Sprint 1 — Split Context & Derived Pagination
### Exercise 0.1: Pure `useReducer` & Split Context
- [x] Implement pure `appReducer` (`src/context/appReducer.js`) with zero side effects.
- [x] Implement `AppProvider.jsx` splitting `AppStateContext`, `AppDispatchContext`, and `AppThemeContext`.
- [x] Synchronize `document.documentElement.dataset.theme` via `useEffect(..., [state.theme])`.
- [x] Fix legacy React 3 & 6 bugs (`class=` -> `className=`, inverted theme toggle removed).

### Exercise 0.2 & Sprint 1: `#JusticeForHimassTanVuu` Evidence Dashboard Shell
- [x] Implement `EvidenceGrid.jsx` using pure `useMemo` derived filtering (player tag + tournament stage + search) & pagination (`totalPages`, `visibleItems`) with **zero secondary `useEffect`**.
- [x] Initialize array states as `[]` (never `""`) and bind stable `key={item._id}`.
- [x] Fetch evidence clips via `AbortController` teardown (`src/hooks/useEvidenceFeed.js`).
- [x] Replace rigid `800px` layout with CSS `@container` queries and `>= 44×44px` touch targets.
- [x] **Acceptance Checkpoint**: `ThemeToggle` wrapped with `React.memo` consuming only `AppThemeContext` + `AppDispatchContext` -> **0 re-renders on page shift**.

---

## Block 3 & Homework 1 (20%): `#JusticeForHimassTanVuu` Telemetry Reels Platform
### Exercise 1.1 & HW1 Frontend: 60fps Vertical Reels & Recoil Telemetry HUD
- [x] Implement `ReelsFeed.jsx` (`height: 100dvh`, `scroll-snap-type: y mandatory`, `overflow-y: scroll`).
- [x] Implement `ReelCard.jsx` (`object-fit: cover`, `IntersectionObserver({ threshold: 0.75 })`, guarded `video.play().catch()`, offscreen `pause()`, `observer.disconnect()` cleanup).
- [x] Replace `react-ticker` & MUI v4 with GPU-accelerated CSS `@keyframes marquee` (`translate3d`) + `@media (prefers-reduced-motion: reduce)` and semantic `<button aria-pressed>` controls (`lucide-react`).
- [x] Implement `RecoilTelemetryHud.jsx` (`fps`, `verticalRecoilDeg`, `syncOffsetMs`, `useMemo` `regionalVariance`, `NOMINAL` >= 59.4 / `MARGINAL` >= 55 / `DESYNC` < 55 badges).

### Exercise 1.2 & HW1 Backend: Express 5 & Mongoose 8 Idempotent Atomic `$inc`
- [x] Implement `server/models/EvidenceReel.js` (strict numeric `endorsements: { type: Number, default: 0, min: 0 }`, `fps`, `verticalRecoilDeg`, `syncOffsetMs`, Sept 23, 2026 ban timeline metadata, compound index `{ createdAt: -1, endorsements: -1 }`).
- [x] Implement `server/models/AppealSignature.js` with compound unique index `{ reelId: 1, voterHash: 1 }`.
- [x] Implement `server/routes/reels.js` using Express 5 native async routes (ZERO Mongoose callbacks):
  - `GET /api/v2/reels`
  - `GET /api/v2/reels/:id/telemetry`
  - `GET /api/v2/reels/:id/ban-timeline`
  - `PATCH /api/v2/reels/:id/endorse` (idempotent `AppealSignature` + atomic `$inc`, HTTP `409 Conflict` on `E11000`)
  - `POST /api/v2/reels/:id/signatures` (explicit signature pipeline matching Slide 30)
- [x] Implement `server/seed.js` with grounded Sept 23, 2026 `#JusticeForHimassTanVuu` esports evidence dataset.
- [x] **Acceptance Checkpoint**: Automated stress test verifies concurrent distinct voters increment atomically with zero lost updates AND duplicate signatures return HTTP `409` with zero extra increment.

---

## Block 5 & Homework 2 (20%): Agentic WebMCP Evidence & Chat Copilot
### Exercises 3.1–3.2 & HW2: Typed W3C WebMCP Toolkit & Safety Boundaries
- [x] Implement `src/agent/webmcpRegistry.js`, `src/hooks/useEvidenceMcp.js`, and `src/hooks/useWebMcpChatTools.js` guarded by `'modelContext' in navigator` with mandatory `unregisterTool()` cleanup on unmount.
- [x] Register all typed WebMCP tools:
  - `searchEvidenceClips` (`readOnlyHint: true`)
  - `queryEvidenceTelemetry` (`readOnlyHint: true`)
  - `compareBanTimeline` (`readOnlyHint: true`)
  - `draftCommunityAppeal` (`readOnlyHint: false`, strict Zod `inputSchema` + `client.requestUserInteraction()`)
  - `sendSupportMessage` (`readOnlyHint: false`, strict Zod `inputSchema` + `client.requestUserInteraction()`)
- [x] Implement `src/agent/promptGuard.js` for prompt-injection detection & untrusted chat stream sanitization.
- [x] Implement `WebMcpCopilotPanel.jsx` + `ConsentModal.jsx` enabling dual-interface live demonstration & human approval verification.
- [x] Deploy machine-readable `public/llms.txt` and strict `public/robots.txt`.
- [x] **Acceptance Checkpoint**: Mutating tools abort immediately with `Action canceled by user` when consent is denied and cannot bypass `requestUserInteraction()`.

---

## Block 4 & Homework 3 (20%): Multi-Room Real-Time Chat & Production Deploy
### Exercises 2.1–2.2, Sprint 3 & HW3: Leak-Free WebSockets, Change Streams & Firebase Auth
- [x] Implement `src/lib/firebase.js` strictly using Firebase v10+/v11+ Modular SDK (`initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`).
- [x] Implement `src/hooks/useRealtimeRoom.js` with strict `[roomId, dispatch]` dependencies (ZERO `[messages]`) and complete teardown (`channel.unbind_all()`, `pusher.unsubscribe()`, `pusher.disconnect()`).
- [x] Implement `server/models/Message.js` (normalized `roomId`, `senderUid`, `senderName`, `role`, `text`, `timestamps: true`).
- [x] Implement `server/middleware/verifyFirebaseToken.js` (Express 5 Bearer token verification returning HTTP `401` on missing/invalid tokens).
- [x] Implement `server/changeStream.js` watching `Message` inserts & `EvidenceReel` updates with resilient error recovery (`reconnectChangeStream`) and Pusher fanout.
- [x] Implement `ChatWorkspace.jsx` & `src/styles/ChatWorkspace.css` supporting dual rooms (`appeal-hub` Community Appeal Hub & `hen-ho-nhung-khong-yeu` Khiem & Huong Giang tactical room), `@container chatWorkspace (max-width: 600px)` drawer with `aria-expanded`, `role="log" aria-live="polite"`, `>= 44×44px` touch targets, and `>= 4.5:1` contrast.
- [x] Prepare production deploy blueprints (`render.yaml`, `vercel.json`, `docker-compose.yml` for local Replica Set) and deployment documentation in `README.md`.
- [x] **Acceptance Checkpoint**: Automated test proves exactly 1 WebSocket connection across 25+ incoming messages, HTTP `401` on unauthorized chat posts, and full production `vite build`.

---

## Evaluation & Defense Readiness (15% Audit + Live Defense)
- [x] Complete `AI_FAILURE_AUDIT.md` with >= 6 audited hallucinations (root cause, broken code, verified fix, verification command).
- [x] Pass all Vitest unit/integration suites (`npm test`), rule guardrails (`npm run audit:rules`), and Vite production build (`npm run build`).
- [ ] User step: Supply live MongoDB Atlas (or local Replica Set) URI, Pusher credentials, and Firebase credentials in `.env` (gitignored), run `npm run seed`, and deploy to Vercel + Render.
