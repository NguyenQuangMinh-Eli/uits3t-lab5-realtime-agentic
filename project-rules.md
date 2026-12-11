# UIT-S3T Lab 5 — Project Engineering Rules (`project-rules.md`)

> **"HTML is the foundation. CSS enhances presentation. JavaScript enhances behavior. AI enhances the developer."**
> **"Generate with AI. Verify with Engineering."**

This document defines mandatory architecture contracts, banned legacy libraries, security boundaries, and verification rules governing `uits3t-lab5-realtime-agentic`.

---

## 1. Critical Guardrails (Zero-Tolerance Rules)

1. **Zero Committed Secrets (-20 pts penalty)**:
   - `.env`, `.env.local`, `.env.*.local`, `*.pem`, and Firebase Admin service account JSON files MUST remain in `.gitignore`.
   - Never hardcode Pusher secrets, MongoDB credentials, or Firebase private keys in source files.
   - Frontend client variables MUST exclusively use the `VITE_*` prefix via `import.meta.env`.
   - Backend secrets MUST exclusively load from `process.env`.
   - All required keys MUST be documented in `.env.example` with placeholder values only.

2. **Zero Mongoose Callback Crashes (Automatic Deduction)**:
   - Mongoose 8 removed callback support from query/model methods.
   - FORBIDDEN: `Model.findById(id, (err, doc) => ...)`, `{ useNewUrlParser: true, useUnifiedTopology: true }`.
   - REQUIRED: Express 5 `async (req, res) =>` handlers with `await` and centralized Express 5 error middleware.
   - Counters MUST use numeric schemas (`{ type: Number, default: 0, min: 0 }`) and atomic `{ $inc: { endorsements: 1 } }` inside `findByIdAndUpdate` — NEVER `likes: String` or non-atomic read-modify-write (`doc.endorsements++; await doc.save()`).

3. **Zero WebSocket Leaks (Automatic Deduction)**:
   - In `src/hooks/useRealtimeRoom.js`, the `useEffect` dependency array MUST strictly be `[roomId, dispatch]` — NEVER include `[messages]`.
   - Cleanup MUST call `channel.unbind_all()`, `pusher.unsubscribe(\`room-${roomId}\`)`, and `pusher.disconnect()`.
   - Verification invariant: **Exactly 1 active WebSocket connection** across 20+ chat messages in Chrome DevTools → Network → WS.

4. **Banned Deprecated Packages**:
   - **FORBIDDEN**: `@material-ui/core`, `@material-ui/icons` (MUI v4), `react-ticker`, `firebase` v8 namespaced SDK (`firebase.initializeApp`, `firebase.auth()`), `styled-components`, `phosphor-react`.
   - **APPROVED MODERN STACK**: React 19, Vite, Tailwind CSS v4 + standard CSS Modules / CSS (`@container`, `100dvh`, `@keyframes marquee`, `prefers-reduced-motion`), `lucide-react`, Firebase v10+/v11+ Modular SDK, Express 5, Mongoose 8, `pusher-js`, `pusher`, `zod`.

---

## 2. React 19 State & Rendering Architecture

- **Pure `useReducer`**: `src/context/appReducer.js` must remain 100% pure — zero network calls, zero `document.*` mutations, zero `Date.now()` impurity inside reducer transitions.
- **Split Context Hierarchy**:
  - `AppStateContext`: exposes read-only application state.
  - `AppDispatchContext`: exposes `dispatch` only so dispatch consumers never re-render on live state updates.
  - `AppThemeContext`: isolates primitive `theme` string so `ThemeToggle` never re-renders on page shifts, filter changes, or incoming chat messages.
  - `document.documentElement.dataset.theme = state.theme` runs inside `useEffect(..., [state.theme])` in `AppProvider.jsx`.
- **Zero-useEffect Derived State**:
  - Filtering, sorting, `totalPages`, and `visibleItems` pagination slices MUST be computed purely during render (or via `useMemo`) — NEVER stored in secondary `useState` synced via `useEffect`.
  - Initialize array states as `[]` (never `""`).
  - Every `.map()` list item MUST use a stable unique `_id` key (never array index).
  - Every async `fetch()` inside `useEffect` MUST attach an `AbortController` and abort on unmount/re-run.

---

## 3. 60fps Media & Backend Concurrency

- Vertical reels feed MUST use `height: 100dvh`, `scroll-snap-type: y mandatory`, `overflow-y: scroll`, and `<video>` styled with `object-fit: cover; width: 100%; height: 100%`.
- Auto-play lifecycle MUST use `IntersectionObserver({ threshold: 0.75 })` with guarded `videoRef.current?.play().catch(...)`, offscreen `pause()`, and `observer.disconnect()` cleanup.
- Ticker animations MUST use GPU-accelerated `transform: translate3d(...)` and honor `@media (prefers-reduced-motion: reduce)`.
- Endorsements MUST guarantee mathematical idempotency via `AppealSignature` compound unique index `{ reelId: 1, voterHash: 1 }` returning HTTP `409 Conflict` on MongoDB `E11000` before any `$inc`.

---

## 4. Agentic Web (W3C WebMCP) & Human-in-the-Loop Safety

- Guard all browser WebMCP calls with `'modelContext' in navigator`.
- Every registered tool MUST be unregistered via `navigator.modelContext.unregisterTool(name)` in its `useEffect` cleanup.
- Read-only tools (`searchEvidenceClips`, `queryEvidenceTelemetry`, `compareBanTimeline`) declare `readOnlyHint: true`.
- Mutating tools (`draftCommunityAppeal`, `sendSupportMessage`) declare `readOnlyHint: false`, validate inputs with `zod`, sanitize against prompt injection, and MUST `await client.requestUserInteraction(...)` before executing any network mutation.
- Machine-readable agent contracts MUST be served at `/llms.txt` (`public/llms.txt`) alongside `/robots.txt` (`public/robots.txt`).

---

## 5. WCAG 2.2 AA & Git Discipline

- Interactive controls MUST use semantic `<button>` elements with minimum `44×44px` touch targets, `aria-pressed` / `aria-expanded`, visible `:focus-visible` outlines, and `>= 4.5:1` text contrast.
- Live chat message logs MUST use `role="log" aria-live="polite"`.
- Chat workspace layout MUST switch cleanly below `600px` using CSS `@container chatWorkspace (max-width: 600px)`.
- Record clean **atomic Git commits** per milestone and log every AI-generated anti-pattern or hallucination in `AI_FAILURE_AUDIT.md`.
