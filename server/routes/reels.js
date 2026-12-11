import crypto from 'node:crypto';
import express from 'express';
import mongoose from 'mongoose';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { AppealSignature } from '../models/AppealSignature.js';
import { optionalFirebaseToken } from '../middleware/verifyFirebaseToken.js';

const router = express.Router();

function computeVoterHash(req) {
  const voterIdentity =
    req.user?.uid ||
    req.headers['x-voter-id'] ||
    req.body?.voterKey ||
    'anonymous-client';
  const ip = req.ip || req.socket?.remoteAddress || '0.0.0.0';
  return crypto
    .createHash('sha256')
    .update(`${ip}:${voterIdentity}`)
    .digest('hex');
}

function classifyTelemetryBadge(fps) {
  if (fps >= 59.4) return 'NOMINAL';
  if (fps >= 55) return 'MARGINAL';
  return 'DESYNC';
}

/**
 * Shared idempotent endorsement pipeline (Slides 19, 25, 30):
 * 1. Persist AppealSignature({ reelId, voterHash }) under compound unique index
 * 2. If MongoServerError E11000 -> HTTP 409 Conflict with ZERO counter increment
 * 3. Otherwise execute atomic EvidenceReel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } })
 */
async function executeIdempotentEndorsement(req, res) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid reel ID format' });
  }

  const reelExists = await EvidenceReel.exists({ _id: id });
  if (!reelExists) {
    return res.status(404).json({ error: 'Reel not found' });
  }

  const voterHash = computeVoterHash(req);

  try {
    await AppealSignature.create({
      reelId: id,
      voterHash,
      signerUid: req.user?.uid || String(req.headers['x-voter-id'] || 'community-anon')
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        error: 'Duplicate signature: this voter has already endorsed this evidence reel',
        code: 'E11000'
      });
    }
    throw err;
  }

  // Atomic $inc mutation — eliminates race conditions & lost updates
  const updated = await EvidenceReel.findByIdAndUpdate(
    id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true }
  );

  if (!updated) {
    await AppealSignature.deleteOne({ reelId: id, voterHash });
    return res.status(404).json({ error: 'Reel not found' });
  }

  return res.status(200).json(updated);
}

// GET /api/v2/reels — Fetch evidence reels with optional filters
router.get('/', async (req, res) => {
  const { player, stage, q } = req.query;
  const filter = {};

  if (player && ['Himass', 'TanVuu'].includes(String(player))) {
    filter.player = String(player);
  }
  if (stage && String(stage).trim()) {
    filter.tournamentStage = String(stage).trim();
  }
  if (q && String(q).trim()) {
    const escaped = String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
      { weapon: { $regex: escaped, $options: 'i' } }
    ];
  }

  const reels = await EvidenceReel.find(filter)
    .sort({ createdAt: -1, endorsements: -1 })
    .lean();

  res.status(200).json({
    count: reels.length,
    reels
  });
});

// GET /api/v2/reels/:id/telemetry — Sub-second recoil tracking data (llms.txt + HW2 WebMCP)
router.get('/:id/telemetry', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid reel ID format' });
  }

  const reel = await EvidenceReel.findById(id).lean();
  if (!reel) {
    return res.status(404).json({ error: 'Reel not found' });
  }

  const badgeState = classifyTelemetryBadge(reel.fps);
  const frameDeltaMs = Number((1000 / Math.max(reel.fps, 1)).toFixed(2));

  res.status(200).json({
    reelId: reel._id.toString(),
    title: reel.title,
    player: reel.player,
    weapon: reel.weapon,
    zone: reel.zone,
    fps: reel.fps,
    verticalRecoilDeg: reel.verticalRecoilDeg,
    syncOffsetMs: reel.syncOffsetMs,
    frameDeltaMs,
    badgeState,
    endorsements: reel.endorsements,
    samples: reel.telemetrySamples || []
  });
});

// GET /api/v2/reels/:id/ban-timeline — Compare KRAFTON ban log vs 60fps handcam POV proof (HW2)
router.get('/:id/ban-timeline', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid reel ID format' });
  }

  const reel = await EvidenceReel.findById(id).lean();
  if (!reel) {
    return res.status(404).json({ error: 'Reel not found' });
  }

  res.status(200).json({
    reelId: reel._id.toString(),
    player: reel.player,
    tournamentStage: reel.tournamentStage,
    fps: reel.fps,
    badgeState: classifyTelemetryBadge(reel.fps),
    banTimeline: reel.banTimeline
  });
});

// PATCH /api/v2/reels/:id/endorse — Idempotent atomic $inc (Exercise 1.2 + HW1)
router.patch('/:id/endorse', optionalFirebaseToken, executeIdempotentEndorsement);

// POST /api/v2/reels/:id/signatures — Explicit signature pipeline (Slide 30 contract)
router.post('/:id/signatures', optionalFirebaseToken, executeIdempotentEndorsement);

export default router;
