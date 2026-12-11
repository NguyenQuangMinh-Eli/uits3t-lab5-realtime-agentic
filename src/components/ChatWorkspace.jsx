import { useEffect, useState } from 'react';
import {
  Bot,
  Hash,
  Menu,
  Radio,
  Send,
  ShieldAlert,
  Wifi,
  WifiOff
} from 'lucide-react';
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js';
import { api } from '../lib/api.js';
import { ROOM_METADATA } from '../lib/seedData.js';
import '../styles/ChatWorkspace.css';

const ROOM_IDS = Object.keys(ROOM_METADATA);

/**
 * Homework 3 & Sprint 3: Multi-Room Real-Time Chat Workspace
 * - Room A: Community Appeal Hub (#JusticeForHimassTanVuu verification)
 * - Room B: "Hen Ho Nhung Khong Yeu" (Khiem & Huong Giang tactical room)
 * - Leak-free useRealtimeRoom(activeRoom) maintaining strictly 1 WebSocket across 20+ messages
 * - CSS @container chatWorkspace (max-width: 600px) adaptive drawer with aria-expanded
 * - WCAG 2.2 AA: role="log" aria-live="polite", >= 44x44px touch targets, >= 4.5:1 bubble contrast
 */
export function ChatWorkspace() {
  const { activeRoom, messagesByRoom, authUser, wsStatus } = useAppState();
  const dispatch = useAppDispatch();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  // Leak-free Pusher WebSocket subscription scoped strictly to [activeRoom, dispatch]
  useRealtimeRoom(activeRoom);

  // Load room history from Express 5 API with AbortController teardown
  useEffect(() => {
    const controller = new AbortController();

    async function loadHistory() {
      try {
        const data = await api.getRoomMessages(activeRoom, { signal: controller.signal });
        if (Array.isArray(data.messages) && data.messages.length > 0) {
          dispatch({
            type: 'SET_ROOM_MESSAGES',
            payload: { roomId: activeRoom, messages: data.messages }
          });
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        // Keep seeded starter messages when backend is offline
      }
    }

    loadHistory();
    return () => controller.abort();
  }, [activeRoom, dispatch]);

  const currentRoom = ROOM_METADATA[activeRoom] || ROOM_METADATA['appeal-hub'];
  const messages = messagesByRoom[activeRoom] || [];

  function selectRoom(roomId) {
    dispatch({ type: 'SET_ACTIVE_ROOM', payload: roomId });
    setDrawerOpen(false);
    setSendError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setSendError('');
    try {
      const created = await api.postChatMessage(activeRoom, {
        text: trimmed,
        role: 'community'
      });
      dispatch({ type: 'APPEND_MESSAGE', payload: created });
      setDraft('');
    } catch (err) {
      setSendError(
        err?.message ||
          'HTTP 401 Unauthorized: Sign in with Firebase v10+ Google OAuth to post verified messages.'
      );
    } finally {
      setSending(false);
    }
  }

  const wsBadgeClass =
    wsStatus.state === 'connected'
      ? 'badge-nominal'
      : wsStatus.state === 'unconfigured'
        ? 'badge-marginal'
        : 'badge-desync';

  return (
    <section aria-labelledby="chat-workspace-heading" className="chat-workspace-container space-y-4">
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-controls="chat-room-drawer"
            aria-label="Toggle chat rooms drawer"
            className="drawer-toggle items-center justify-center rounded-lg border px-3 py-2 text-sm font-bold"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <Menu size={18} aria-hidden="true" />
          </button>

          <div>
            <h2 id="chat-workspace-heading" className="text-xl font-bold">
              Multi-Room Real-Time Chat Workspace
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Scoped MongoDB Change Streams + Leak-Free Pusher Hook + Firebase v10+ Token Guard.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-bold ${wsBadgeClass}`}>
            {wsStatus.state === 'connected' ? (
              <Wifi size={14} aria-hidden="true" />
            ) : (
              <WifiOff size={14} aria-hidden="true" />
            )}
            <span>
              WS: {wsStatus.state} ({wsStatus.activeConnections} socket)
            </span>
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-bold"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <Radio size={14} aria-hidden="true" />
            <span>Streamed: {wsStatus.messagesReceived}</span>
          </span>
        </div>
      </div>

      <div className="chat-workspace-grid">
        {/* Adaptive Container-Query Room Drawer (collapses < 600px) */}
        <aside
          id="chat-room-drawer"
          aria-label="Chat rooms"
          aria-expanded={drawerOpen}
          className="chat-drawer rounded-xl border p-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <h3 className="mb-2 px-2 font-mono text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Active Tactical Channels
          </h3>
          <nav aria-label="Select chat room" className="space-y-2">
            {ROOM_IDS.map((roomId) => {
              const room = ROOM_METADATA[roomId];
              const isSelected = roomId === activeRoom;
              const count = (messagesByRoom[roomId] || []).length;

              return (
                <button
                  key={roomId}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => selectRoom(roomId)}
                  className="touch-target flex w-full flex-col items-start rounded-xl border p-3 text-left transition-colors"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                    color: isSelected ? 'var(--accent-primary-ink)' : 'var(--text-primary)',
                    borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)'
                  }}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                      <Hash size={15} aria-hidden="true" />
                      {room.title}
                    </span>
                    <span className="font-mono text-xs font-bold opacity-90">{count}</span>
                  </div>
                  <span className="mt-1 text-xs opacity-90">{room.subtitle}</span>
                </button>
              );
            })}
          </nav>

          <div
            className="mt-4 rounded-lg border p-3 text-xs"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)'
            }}
          >
            <p className="font-bold" style={{ color: 'var(--text-primary)' }}>
              Zero-Leak Guarantee
            </p>
            <p className="mt-1">
              Switching rooms executes <code>unbind_all()</code>, <code>unsubscribe()</code>, and{' '}
              <code>disconnect()</code> so only 1 WebSocket exists at any time.
            </p>
          </div>
        </aside>

        {/* Main Room Conversation Stream */}
        <div
          className="flex flex-col rounded-xl border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <h3 className="text-base font-bold">
                #{currentRoom.title}
              </h3>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {currentRoom.subtitle}
              </p>
            </div>
            <span className="rounded-md px-2.5 py-1 font-mono text-xs font-bold badge-nominal">
              {currentRoom.badge} • room-{currentRoom.id}
            </span>
          </div>

          <div
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label={`Messages in ${currentRoom.title}`}
            className="chat-log-scroll space-y-3 p-4"
          >
            {messages.map((msg) => {
              const isSelf = Boolean(authUser && msg.senderUid === authUser.uid);
              const bubbleClass = msg.agentAssisted
                ? 'chat-bubble chat-bubble-agent'
                : isSelf
                  ? 'chat-bubble chat-bubble-self'
                  : 'chat-bubble';

              return (
                <article
                  key={msg._id}
                  className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                >
                  <div className={`max-w-[85%] ${bubbleClass}`}>
                    <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                      <strong className="text-white">{msg.senderName}</strong>
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] uppercase text-sky-200">
                        {msg.agentAssisted ? (
                          <span className="inline-flex items-center gap-1">
                            <Bot size={11} aria-hidden="true" /> agent-assisted
                          </span>
                        ) : (
                          msg.role || 'community'
                        )}
                      </span>
                      <time dateTime={msg.createdAt}>
                        {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </time>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-50">{msg.text}</p>
                  </div>
                </article>
              );
            })}
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-2 border-t p-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {sendError && (
              <p role="alert" className="inline-flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold badge-desync">
                <ShieldAlert size={16} aria-hidden="true" />
                <span>{sendError}</span>
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <label htmlFor="chat-message-input" className="sr-only">
                Message for {currentRoom.title}
              </label>
              <input
                id="chat-message-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  authUser
                    ? `Send verified message to #${currentRoom.title}...`
                    : 'Sign in with Firebase v10+ Google OAuth to post (HTTP 401 guard active)...'
                }
                className="touch-target min-w-[200px] flex-1 rounded-lg border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)'
                }}
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                aria-label="Send chat message"
                className="chat-send-btn inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-bold disabled:opacity-45"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary-ink)'
                }}
              >
                <Send size={16} aria-hidden="true" />
                <span>{sending ? 'Sending...' : 'Send'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
