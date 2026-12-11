import { ShieldAlert, Check, X } from 'lucide-react';

/**
 * WCAG 2.2 AA Human-in-the-Loop Confirmation Modal backing client.requestUserInteraction()
 */
export function ConsentModal({ request, onDecision }) {
  if (!request) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-modal-title"
      aria-describedby="consent-modal-desc"
    >
      <div
        className="w-full max-w-lg rounded-2xl border p-6 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--status-marginal-border)',
          color: 'var(--text-primary)'
        }}
      >
        <div className="mb-3 flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl badge-marginal">
            <ShieldAlert size={22} aria-hidden="true" />
          </span>
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
              W3C WebMCP • requestUserInteraction()
            </p>
            <h2 id="consent-modal-title" className="text-lg font-bold">
              Human Approval Required: <code>{request.toolName}</code>
            </h2>
          </div>
        </div>

        <p id="consent-modal-desc" className="mb-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
          {request.prompt || request.reason}
        </p>

        {request.payload && (
          <pre
            className="mb-5 max-h-48 overflow-auto rounded-lg border p-3 font-mono text-xs"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            {JSON.stringify(request.payload, null, 2)}
          </pre>
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => onDecision(false)}
            className="touch-target inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-sm font-bold"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <X size={16} aria-hidden="true" />
            <span>Reject / Cancel</span>
          </button>

          <button
            type="button"
            onClick={() => onDecision(true)}
            className="touch-target inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-bold"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-primary-ink)'
            }}
          >
            <Check size={16} aria-hidden="true" />
            <span>Approve &amp; Execute</span>
          </button>
        </div>
      </div>
    </div>
  );
}
