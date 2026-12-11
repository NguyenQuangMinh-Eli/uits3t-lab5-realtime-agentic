import { useMemo } from 'react';
import { ChevronLeft, ChevronRight, Filter, Search } from 'lucide-react';
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx';
import { EvidenceCard } from './EvidenceCard.jsx';

const PLAYER_TAGS = ['', 'Himass', 'TanVuu'];

/**
 * Exercise 0.2 & Sprint 1 Code Contract (Slide 8 & Slide 23):
 * - ZERO secondary useEffect hooks for filtering or pagination slicing
 * - Pure derived state computed during render with useMemo
 * - Stable MongoDB item._id keys (never unstable array index)
 * - Responsive CSS @container grid (no rigid 800px containers) & >= 44x44px touch targets
 */
export function EvidenceGrid() {
  const {
    evidenceList,
    evidenceSource,
    filterTag,
    stageFilter,
    searchQuery,
    currentPage,
    pageSize
  } = useAppState();
  const dispatch = useAppDispatch();

  const stages = useMemo(() => {
    const unique = new Set(evidenceList.map((clip) => clip.tournamentStage));
    return ['', ...Array.from(unique)];
  }, [evidenceList]);

  // Pure derived filtering — ZERO useEffect
  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return evidenceList.filter((clip) => {
      if (filterTag && clip.player !== filterTag) return false;
      if (stageFilter && clip.tournamentStage !== stageFilter) return false;
      if (q) {
        const haystack = `${clip.title} ${clip.weapon} ${clip.description} ${clip.player}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [evidenceList, filterTag, stageFilter, searchQuery]);

  // Pure derived pagination — ZERO useEffect
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const visibleItems = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return filtered.slice(startIdx, startIdx + pageSize);
  }, [filtered, safePage, pageSize]);

  return (
    <section aria-labelledby="evidence-archive-heading" className="space-y-4">
      <div
        className="rounded-xl border p-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="evidence-archive-heading" className="text-xl font-bold">
              #JusticeForHimassTanVuu Technical Evidence Archive
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Zero-Effect derived filtering &amp; pagination across Sept 23, 2026 handcam telemetry dossiers
              ({filtered.length} matching clips • source: {evidenceSource}).
            </p>
          </div>
          <span className="rounded-md px-2.5 py-1 font-mono text-xs font-bold badge-nominal">
            Pure useMemo • 0 useEffect
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by player">
            <Filter size={16} aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
            {PLAYER_TAGS.map((tag) => {
              const active = filterTag === tag;
              return (
                <button
                  key={tag || 'all-players'}
                  type="button"
                  aria-pressed={active}
                  onClick={() => dispatch({ type: 'SET_FILTER_TAG', payload: tag })}
                  className="touch-target rounded-lg border px-3.5 py-2 text-sm font-semibold"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                    color: active ? 'var(--accent-primary-ink)' : 'var(--text-primary)',
                    borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)'
                  }}
                >
                  {tag || 'All Players'}
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <span style={{ color: 'var(--text-secondary)' }}>Stage</span>
            <select
              aria-label="Filter by tournament stage"
              value={stageFilter}
              onChange={(e) => dispatch({ type: 'SET_STAGE_FILTER', payload: e.target.value })}
              className="touch-target rounded-lg border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            >
              {stages.map((st) => (
                <option key={st || 'all-stages'} value={st}>
                  {st || 'All Tournament Stages'}
                </option>
              ))}
            </select>
          </label>

          <label className="relative flex min-w-[220px] flex-1 items-center">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="search"
              aria-label="Search evidence clips"
              placeholder="Search weapon, map, or finding..."
              value={searchQuery}
              onChange={(e) => dispatch({ type: 'SET_SEARCH_QUERY', payload: e.target.value })}
              className="touch-target w-full rounded-lg border py-2 pl-9 pr-3 text-sm"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            />
          </label>
        </div>
      </div>

      <div className="evidence-container">
        {visibleItems.length === 0 ? (
          <div
            className="rounded-xl border p-8 text-center text-sm"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)'
            }}
          >
            No evidence clips match your current filters.
          </div>
        ) : (
          <div className="evidence-grid">
            {visibleItems.map((clip) => (
              <EvidenceCard key={clip._id} clip={clip} />
            ))}
          </div>
        )}
      </div>

      <nav
        aria-label="Evidence pagination"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> (showing{' '}
          {visibleItems.length} of {filtered.length} clips)
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => dispatch({ type: 'SET_PAGE', payload: safePage - 1 })}
            aria-label="Previous page"
            className="touch-target inline-flex items-center gap-1 rounded-lg border px-3.5 py-2 text-sm font-semibold disabled:opacity-45"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span>Prev</span>
          </button>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => dispatch({ type: 'SET_PAGE', payload: safePage + 1 })}
            aria-label="Next page"
            className="touch-target inline-flex items-center gap-1 rounded-lg border px-3.5 py-2 text-sm font-semibold disabled:opacity-45"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <span>Next</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </nav>
    </section>
  );
}
