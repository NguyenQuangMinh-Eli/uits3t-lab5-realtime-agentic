import { useMemo } from 'react';
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx';
import { ReelCard } from './ReelCard.jsx';
import '../styles/Reels.css';

/**
 * Homework 1: 100dvh Vertical Scroll-Snap Reels Feed
 * Uses pure derived filtering with zero secondary useEffect hooks.
 */
export function ReelsFeed() {
  const { evidenceList, filterTag, selectedReelId } = useAppState();
  const dispatch = useAppDispatch();

  const orderedReels = useMemo(() => {
    const filtered = evidenceList.filter((clip) => !filterTag || clip.player === filterTag);
    if (!selectedReelId) return filtered;
    const selected = filtered.find((c) => c._id === selectedReelId);
    if (!selected) return filtered;
    return [selected, ...filtered.filter((c) => c._id !== selectedReelId)];
  }, [evidenceList, filterTag, selectedReelId]);

  return (
    <section aria-labelledby="reels-feed-heading" className="space-y-3">
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        <div>
          <h2 id="reels-feed-heading" className="text-xl font-bold">
            60fps Handcam POV Telemetry Reels
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Scroll vertically (<code>100dvh</code> + <code>scroll-snap-type: y mandatory</code>).{' '}
            <code>IntersectionObserver</code> auto-plays active clips and pauses offscreen decoders.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter reels by player">
          {['', 'Himass', 'TanVuu'].map((player) => {
            const active = filterTag === player;
            return (
              <button
                key={player || 'all-reels'}
                type="button"
                aria-pressed={active}
                onClick={() => dispatch({ type: 'SET_FILTER_TAG', payload: player })}
                className="touch-target rounded-lg border px-3.5 py-2 text-sm font-semibold"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                  color: active ? 'var(--accent-primary-ink)' : 'var(--text-primary)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)'
                }}
              >
                {player || 'All Reels'}
              </button>
            );
          })}
        </div>
      </div>

      <div className="reels-viewport" tabIndex={0} aria-label="Vertical telemetry reels feed">
        {orderedReels.map((reel) => (
          <ReelCard key={reel._id} reel={reel} />
        ))}
      </div>
    </section>
  );
}
