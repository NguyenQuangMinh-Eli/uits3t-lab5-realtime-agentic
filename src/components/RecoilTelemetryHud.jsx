import { useMemo } from 'react';
import { Gauge } from 'lucide-react';

const ZONE_BASELINES = {
  'APAC-SG': 12.0,
  'KR-SEOUL': 12.4,
  'EU-FRA': 11.8,
  'NA-VA': 11.5
};

export function calcZoneDelta(verticalRecoilDeg, zone = 'APAC-SG') {
  const baseline = ZONE_BASELINES[zone] ?? 12.0;
  return Number((verticalRecoilDeg - baseline).toFixed(2));
}

export function classifyFpsBadge(fps) {
  if (fps >= 59.4) return 'NOMINAL';
  if (fps >= 55) return 'MARGINAL';
  return 'DESYNC';
}

/**
 * Homework 1 Code Contract (Slide 30):
 * Derived Telemetry Metric HUD Overlay (60fps target)
 * - NOMINAL: 60fps ± 1% (>= 59.4 fps)
 * - MARGINAL: 55 - 59.3 fps (Frame jitter tolerance zone)
 * - DESYNC: < 55 fps (Audio-video sync invalidation threshold)
 */
export function RecoilTelemetryHud({ telemetry, zone = 'APAC-SG', onZoneChange }) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry;

  const regionalVariance = useMemo(
    () => calcZoneDelta(verticalRecoilDeg, zone),
    [verticalRecoilDeg, zone]
  );

  const badgeState = classifyFpsBadge(fps);
  const badgeClass =
    badgeState === 'NOMINAL'
      ? 'badge-nominal'
      : badgeState === 'MARGINAL'
      ? 'badge-marginal'
      : 'badge-desync';

  return (
    <div className="hud-overlay-canvas" aria-label="60fps recoil telemetry HUD">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
          <Gauge size={16} aria-hidden="true" />
          <span>60fps Handcam Telemetry HUD</span>
        </div>

        <div className="flex items-center gap-2">
          {onZoneChange && (
            <select
              aria-label="Tournament server zone"
              value={zone}
              onChange={(e) => onZoneChange(e.target.value)}
              className="rounded-md border border-slate-600 bg-slate-900 px-2 py-1 font-mono text-xs text-slate-100"
            >
              {Object.keys(ZONE_BASELINES).map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          )}
          <span className={`rounded-md px-2.5 py-0.5 font-mono text-xs font-bold ${badgeClass}`}>
            {badgeState}
          </span>
        </div>
      </div>

      <p className="font-mono text-xs sm:text-sm text-slate-100">
        fps: <strong>{fps.toFixed(1)}</strong> | verticalRecoilDeg:{' '}
        <strong>{verticalRecoilDeg.toFixed(1)}°</strong> | syncOffset:{' '}
        <strong>{syncOffsetMs}ms</strong> | zoneDelta ({zone}):{' '}
        <strong>
          {regionalVariance >= 0 ? `+${regionalVariance}°` : `${regionalVariance}°`}
        </strong>
      </p>
    </div>
  );
}
