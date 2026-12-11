import { useEffect, useRef, useState } from 'react';
import { Bot, Film, LayoutGrid, MessageSquare, ShieldCheck } from 'lucide-react';
import { AppProvider, useAppDispatch, useAppState } from './context/AppProvider.jsx';
import { useEvidenceFeed } from './hooks/useEvidenceFeed.js';
import { useEvidenceMcp } from './hooks/useEvidenceMcp.js';
import { useWebMcpChatTools } from './hooks/useWebMcpChatTools.js';
import { setUiConsentHandler } from './agent/webmcpRegistry.js';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { AuthBar } from './components/AuthBar.jsx';
import { EvidenceGrid } from './components/EvidenceGrid.jsx';
import { ReelsFeed } from './components/ReelsFeed.jsx';
import { WebMcpCopilotPanel } from './components/WebMcpCopilotPanel.jsx';
import { ChatWorkspace } from './components/ChatWorkspace.jsx';
import { ConsentModal } from './components/ConsentModal.jsx';

const NAV_TABS = [
  { id: 'evidence', label: 'Evidence Archive', badge: 'Sprint 1', icon: LayoutGrid },
  { id: 'reels', label: '60fps Reels', badge: 'HW 1', icon: Film },
  { id: 'copilot', label: 'WebMCP Copilot', badge: 'HW 2', icon: Bot },
  { id: 'chat', label: 'Real-Time Chat', badge: 'HW 3', icon: MessageSquare }
];

function WorkspaceShell() {
  const { activeTab } = useAppState();
  const dispatch = useAppDispatch();
  const [consentReq, setConsentReq] = useState(null);
  const consentResolverRef = useRef(null);

  // Hydrate evidence reels via AbortController + register all W3C WebMCP tools
  useEvidenceFeed();
  useEvidenceMcp();
  useWebMcpChatTools();

  // Connect ConsentModal to the mandatory WebMCP requestUserInteraction() gate
  useEffect(() => {
    setUiConsentHandler((requestPayload) => {
      return new Promise((resolve) => {
        consentResolverRef.current = resolve;
        setConsentReq(requestPayload);
      });
    });

    return () => {
      setUiConsentHandler(null);
      if (consentResolverRef.current) {
        consentResolverRef.current(false);
        consentResolverRef.current = null;
      }
    };
  }, []);

  function handleConsentDecision(approved) {
    const resolve = consentResolverRef.current;
    consentResolverRef.current = null;
    setConsentReq(null);
    if (resolve) resolve(approved);
  }

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 92%, transparent)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl font-bold"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-ink)'
              }}
            >
              <ShieldCheck size={22} aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
                UIT-S3T Lab 5 • #JusticeForHimassTanVuu
              </h1>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Pure Reducer + Split Context • 60fps Telemetry Reels • W3C WebMCP • Change Streams
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AuthBar />
            <ThemeToggle />
          </div>
        </div>

        <nav
          aria-label="Lab 5 assignment modules"
          className="mx-auto flex max-w-7xl flex-wrap gap-2 px-4 pb-3"
        >
          {NAV_TABS.map(({ id, label, badge, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', payload: id })}
                className="touch-target inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-bold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                  color: active ? 'var(--accent-primary-ink)' : 'var(--text-primary)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)'
                }}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{label}</span>
                <span className="rounded px-1.5 py-0.5 font-mono text-[11px] opacity-85 border border-current/25">
                  {badge}
                </span>
              </button>
            );
          })}
        </nav>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        {activeTab === 'evidence' && <EvidenceGrid />}
        {activeTab === 'reels' && <ReelsFeed />}
        {activeTab === 'copilot' && <WebMcpCopilotPanel />}
        {activeTab === 'chat' && <ChatWorkspace />}
      </main>

      <footer
        className="border-t px-4 py-4 text-center text-xs"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-secondary)'
        }}
      >
        UIT-VNUHCM • Smart Software System Team (S3T) • Lab 5 Full-Stack Real-Time &amp; Agentic Web •{' '}
        <a href="/llms.txt" className="underline font-semibold">
          /llms.txt
        </a>{' '}
        •{' '}
        <a href="/robots.txt" className="underline font-semibold">
          /robots.txt
        </a>
      </footer>

      <ConsentModal request={consentReq} onDecision={handleConsentDecision} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <WorkspaceShell />
    </AppProvider>
  );
}
