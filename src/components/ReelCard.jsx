import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  ThumbsUp,
  Volume2,
  VolumeX
} from 'lucide-react';
import { api } from '../lib/api.js';
import { attachTelemetryVideoStream } from '../lib/handcamStream.js';
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx';
import { RecoilTelemetryHud } from './RecoilTelemetryHud.jsx';

/**
 * Exercise 1.1 & Homework 1 Code Contract (Slides 10, 19, 24):
 * - IntersectionObserver({ threshold: 0.75 }) auto-play with video.play().catch()
 * - Offscreen pause() freeing hardware decoder & observer.disconnect() cleanup
 * - GPU-accelerated CSS marquee ticker (ZERO react-ticker)
 * - WCAG 2.2 AA semantic <button aria-pressed> controls (>= 44x44px)
 * - Wired to PATCH /api/v2/reels/:id/endorse idempotent atomic $inc endpoint (HTTP 409 on E11000)
 */
export function ReelCard({ reel }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const dispatch = useAppDispatch();
  const { endorsedIds } = useAppState();

  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [zone, setZone] = useState(reel.zone || 'APAC-SG');
  const [endorseStatus, setEndorseStatus] = useState('');
  const [busyEndorse, setBusyEndorse] = useState(false);

  const hasEndorsed = endorsedIds.includes(reel._id);

  // Attach local 60fps Canvas MediaStream for telemetry:// handcam sources
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return undefined;

    if (reel.videoUrl.startsWith('telemetry://')) {
      return attachTelemetryVideoStream(videoEl, reel);
    }

    const handleMediaError = () => {
      attachTelemetryVideoStream(videoEl, reel);
    };
    videoEl.addEventListener('error', handleMediaError, { once: true });
    return () => videoEl.removeEventListener('error', handleMediaError);
  }, [reel]);

  // Viewport Auto-Play Engine & Observer Lifecycle (Slide 24 Contract)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoRef.current
            ?.play()
            .then(() => setIsPlaying(true))
            .catch((err) => {
              console.debug('Autoplay blocked', err);
              setMuted(true);
              setIsPlaying(false);
            });
        } else {
          videoRef.current?.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.75 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    // Explicit teardown prevents observer memory leaks
    return () => observer.disconnect();
  }, []);

  function togglePlayback() {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (videoEl.paused) {
      videoEl
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setMuted(true));
    } else {
      videoEl.pause();
      setIsPlaying(false);
    }
  }

  async function handleEndorse() {
    if (busyEndorse) return;
    setBusyEndorse(true);
    setEndorseStatus('');
    try {
      const updated = await api.endorseReel(reel._id);
      dispatch({ type: 'UPSERT_EVIDENCE_REEL', payload: updated });
      dispatch({ type: 'MARK_REEL_ENDORSED', payload: reel._id });
      setEndorseStatus('Endorsement recorded atomically ($inc).');
    } catch (err) {
      if (err?.status === 409) {
        dispatch({ type: 'MARK_REEL_ENDORSED', payload: reel._id });
        setEndorseStatus('HTTP 409 Conflict (E11000): Duplicate vote blocked idempotently.');
      } else {
        // Offline preview fallback if backend isn't booted yet
        if (!hasEndorsed) {
          dispatch({
            type: 'UPSERT_EVIDENCE_REEL',
            payload: { ...reel, endorsements: reel.endorsements + 1 }
          });
          dispatch({ type: 'MARK_REEL_ENDORSED', payload: reel._id });
          setEndorseStatus('Preview mode: local endorsement applied (connect MongoDB for atomic $inc).');
        } else {
          setEndorseStatus('Already endorsed in this session.');
        }
      }
    } finally {
      setBusyEndorse(false);
    }
  }

  const tickerText = `#JusticeForHimassTanVuu • ${reel.player} • ${reel.tournamentStage} • ${reel.weapon} • BAN TIMELINE ${reel.banTimeline?.banDate || '2026-09-23'} • DELTA ${reel.banTimeline?.deltaMs ?? 0}ms • ${reel.banTimeline?.matchId || 'PGS-2026'}`;

  return (
    <article ref={containerRef} className="reel-slide" aria-label={`Evidence reel: ${reel.title}`}>
      <video
        ref={videoRef}
        className="reel-video-layer"
        src={reel.videoUrl.startsWith('telemetry://') ? undefined : reel.videoUrl}
        muted={muted}
        loop
        playsInline
        aria-label={`60fps handcam video for ${reel.player}`}
      />
      <div className="reel-scrim" aria-hidden="true" />

      {/* Top HUD Overlay */}
      <div className="relative z-10 p-4">
        <RecoilTelemetryHud
          telemetry={{
            fps: reel.fps,
            verticalRecoilDeg: reel.verticalRecoilDeg,
            syncOffsetMs: reel.syncOffsetMs
          }}
          zone={zone}
          onZoneChange={setZone}
        />
      </div>

      {/* Bottom Controls & GPU-Accelerated CSS Marquee */}
      <div className="relative z-10 space-y-3 p-4 text-slate-50">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <span className="inline-block rounded-md bg-sky-500/20 px-2.5 py-1 font-mono text-xs font-bold text-sky-200 border border-sky-400/40">
              {reel.player} • {reel.tournamentStage}
            </span>
            <h3 className="text-lg font-bold leading-tight text-white">{reel.title}</h3>
            <p className="text-sm text-slate-200">{reel.description}</p>
            <p className="font-mono text-xs text-slate-300">
              Handcam Audit: {reel.banTimeline?.handcamFinding}
            </p>
          </div>

          <div className="flex flex-row sm:flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={togglePlayback}
              aria-pressed={isPlaying}
              aria-label="Toggle reel playback"
              className="touch-target inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-500 bg-slate-900/90 px-4 py-2.5 text-sm font-bold text-white"
            >
              {isPlaying ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              aria-pressed={muted}
              aria-label={muted ? 'Unmute reel audio' : 'Mute reel audio'}
              className="touch-target inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-500 bg-slate-900/90 px-4 py-2.5 text-sm font-bold text-white"
            >
              {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
              <span>{muted ? 'Muted' : 'Audio'}</span>
            </button>

            <button
              type="button"
              onClick={handleEndorse}
              disabled={busyEndorse}
              aria-pressed={hasEndorsed}
              aria-label={`Endorse ${reel.player} evidence reel (${reel.endorsements} signatures)`}
              className="touch-target inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors"
              style={{
                backgroundColor: hasEndorsed ? '#166534' : '#38bdf8',
                color: hasEndorsed ? '#f0fdf4' : '#082f49'
              }}
            >
              {hasEndorsed ? (
                <CheckCircle2 size={18} aria-hidden="true" />
              ) : (
                <ThumbsUp size={18} aria-hidden="true" />
              )}
              <span>{reel.endorsements}</span>
            </button>
          </div>
        </div>

        {endorseStatus && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-lg bg-slate-900/90 px-3 py-1.5 font-mono text-xs text-sky-200 border border-sky-500/40"
          >
            {endorseStatus}
          </p>
        )}

        <div className="ticker-viewport" aria-label="Telemetry metadata ticker">
          <div className="ticker-track font-mono text-xs font-semibold text-sky-200">
            <span>{tickerText}</span>
            <span aria-hidden="true">{tickerText}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
