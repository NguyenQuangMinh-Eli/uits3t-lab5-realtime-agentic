/**
 * Synthetic 60fps Handcam Telemetry Video Stream Generator
 * Powers <video srcObject={...}> when offline or using `telemetry://` URLs
 * so IntersectionObserver play()/pause() and object-fit: cover operate on a real HTMLVideoElement.
 */
export function attachTelemetryVideoStream(videoEl, reel) {
  if (!videoEl || typeof document === 'undefined') return () => {};
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.captureStream !== 'function') {
    return () => {};
  }

  let rafId = null;
  let frameCount = 0;
  let stopped = false;

  const accent = reel.player === 'Himass' ? '#38bdf8' : '#a78bfa';
  const badgeColor =
    reel.fps >= 59.4 ? '#22c55e' : reel.fps >= 55 ? '#f59e0b' : '#ef4444';

  function drawFrame() {
    if (stopped) return;
    frameCount += 1;
    const t = frameCount * 0.04;

    // Background tactical grid
    ctx.fillStyle = '#070d1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.09)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Simulated POV crosshair & natural recoil compensation path
    const cx = canvas.width / 2 + Math.sin(t * 1.4) * 32;
    const cy = canvas.height * 0.44 + Math.cos(t * 2.1) * (reel.verticalRecoilDeg * 1.8);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 64, cy);
    ctx.lineTo(cx - 18, cy);
    ctx.moveTo(cx + 18, cy);
    ctx.lineTo(cx + 64, cy);
    ctx.moveTo(cx, cy - 64);
    ctx.lineTo(cx, cy - 18);
    ctx.moveTo(cx, cy + 18);
    ctx.lineTo(cx, cy + 64);
    ctx.stroke();

    // Handcam wrist vector box (lower-middle)
    const boxX = 64;
    const boxY = 670;
    const boxW = canvas.width - 128;
    const boxH = 190;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    // Live vertical recoil waveform
    ctx.beginPath();
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 3;
    for (let i = 0; i < boxW - 32; i += 6) {
      const px = boxX + 16 + i;
      const wave =
        Math.sin((i + frameCount * 4) * 0.03) * 28 +
        Math.cos((i + frameCount * 2) * 0.07) * 10;
      const py = boxY + boxH / 2 + wave;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Telemetry header stamp rendered into stream
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 26px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`HANDCAM POV // ${reel.player.toUpperCase()}`, boxX + 18, boxY + 38);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '18px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      `FRAME #${String(frameCount).padStart(5, '0')} | ${reel.fps.toFixed(1)} FPS | ${reel.verticalRecoilDeg}° | OFFSET ${reel.syncOffsetMs}ms`,
      boxX + 18,
      boxY + boxH - 18
    );

    rafId = window.requestAnimationFrame(drawFrame);
  }

  drawFrame();
  const stream = canvas.captureStream(60);
  videoEl.srcObject = stream;

  return () => {
    stopped = true;
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    stream.getTracks().forEach((track) => track.stop());
    if (videoEl.srcObject === stream) {
      videoEl.srcObject = null;
    }
  };
}
