import express from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { AppealDraft } from '../models/AppealDraft.js';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';

const draftAppealSchema = z.object({
  reelId: z.string().refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid reelId'),
  player: z.enum(['Himass', 'TanVuu']),
  summary: z.string().trim().min(20, 'Summary must be at least 20 characters').max(600),
  requestedAction: z.enum(['handcam-audit', 'ban-review', 'telemetry-release']),
  consentConfirmed: z.literal(true, {
    errorMap: () => ({ message: 'Human-in-the-loop consentConfirmed=true is mandatory' })
  })
});

export function createAppealsRouter(authMiddleware = verifyFirebaseToken) {
  const router = express.Router();

  router.get('/drafts', async (_req, res) => {
    const drafts = await AppealDraft.find().sort({ createdAt: -1 }).limit(30).lean();
    res.status(200).json({ count: drafts.length, drafts });
  });

  router.post('/draft', authMiddleware, async (req, res) => {
    const parsed = draftAppealSchema.parse(req.body);
    const reel = await EvidenceReel.findById(parsed.reelId).lean();
    if (!reel) {
      return res.status(404).json({ error: 'Referenced evidence reel not found' });
    }

    const badgeState = reel.fps >= 59.4 ? 'NOMINAL' : reel.fps >= 55 ? 'MARGINAL' : 'DESYNC';

    const draft = await AppealDraft.create({
      reelId: reel._id,
      player: parsed.player,
      summary: parsed.summary,
      requestedAction: parsed.requestedAction,
      verifiedTelemetry: {
        fps: reel.fps,
        verticalRecoilDeg: reel.verticalRecoilDeg,
        syncOffsetMs: reel.syncOffsetMs,
        badgeState
      },
      authorUid: req.user.uid,
      authorName: req.user.name || req.user.email || 'Verified Analyst',
      consentConfirmed: true
    });

    res.status(201).json(draft);
  });

  return router;
}

export default createAppealsRouter();
