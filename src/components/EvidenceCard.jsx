import { Activity, Film, ThumbsUp } from 'lucide-react';
import { useAppDispatch } from '../context/AppProvider.jsx';

function getBadgeMeta(fps) {
  if (fps >= 59.4) return { label: 'NOMINAL', className: 'badge-nominal' };
  if (fps >= 55) return { label: 'MARGINAL', className: 'badge-marginal' };
  return { label: 'DESYNC', className: 'badge-desync' };
}

export function EvidenceCard({ clip }) {
  const dispatch = useAppDispatch();
  const badge = getBadgeMeta(clip.fps);

  function openInReels() {
    dispatch({ type: 'SELECT_REEL', payload: clip._id });
    dispatch({ type: 'SET_ACTIVE_TAB', payload: 'reels' });
  }

  function inspectWithCopilot() {
    dispatch({ type: 'SELECT_REEL', payload: clip._id });
    dispatch({ type: 'SET_ACTIVE_TAB', payload: 'copilot' });
  }

  return (
    <article
      className="flex flex-col justify-between rounded-xl border p-4 shadow-sm"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)'
      }}
    >
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className="rounded-md px-2.5 py-1 text-xs font-bold uppercase tracking-wide"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            {clip.player} • {clip.tournamentStage}
          </span>
          <span className={`rounded-md px-2.5 py-1 text-xs font-bold ${badge.className}`}>
            {badge.label} ({clip.fps.toFixed(1)} fps)
          </span>
        </div>

        <h3 className="mb-2 text-base font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
          {clip.title}
        </h3>

        <p className="mb-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
          {clip.description}
        </p>

        <dl
          className="mb-4 grid grid-cols-3 gap-2 rounded-lg border p-2.5 font-mono text-xs"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)'
          }}
        >
          <div>
            <dt style={{ color: 'var(--text-muted)' }}>Recoil</dt>
            <dd className="font-bold">{clip.verticalRecoilDeg}°</dd>
          </div>
          <div>
            <dt style={{ color: 'var(--text-muted)' }}>Offset</dt>
            <dd className="font-bold">{clip.syncOffsetMs}ms</dd>
          </div>
          <div>
            <dt style={{ color: 'var(--text-muted)' }}>Endorsed</dt>
            <dd className="inline-flex items-center gap-1 font-bold">
              <ThumbsUp size={12} aria-hidden="true" />
              {clip.endorsements}
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={openInReels}
          className="touch-target inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-primary-ink)'
          }}
        >
          <Film size={16} aria-hidden="true" />
          <span>Watch 60fps Reel</span>
        </button>

        <button
          type="button"
          onClick={inspectWithCopilot}
          className="touch-target inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)'
          }}
        >
          <Activity size={16} aria-hidden="true" />
          <span>WebMCP Audit</span>
        </button>
      </div>
    </article>
  );
}
