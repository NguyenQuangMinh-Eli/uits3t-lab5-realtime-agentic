// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../server/app.js';
import { EvidenceReel } from '../server/models/EvidenceReel.js';
import { AppealSignature } from '../server/models/AppealSignature.js';
import { Message } from '../server/models/Message.js';
import { SEED_REELS } from '../src/lib/seedData.js';

const TEST_MONGO_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/uits3t_lab5_vitest';

let dbConnected = false;
let seededReelId = null;

beforeAll(async () => {
  try {
    await mongoose.connect(TEST_MONGO_URI, { serverSelectionTimeoutMS: 4000 });
    dbConnected = true;
    await mongoose.connection.db.dropDatabase();
    await EvidenceReel.syncIndexes();
    await AppealSignature.syncIndexes();
    await Message.syncIndexes();

    const { _id, ...firstReel } = SEED_REELS[0];
    const doc = await EvidenceReel.create(firstReel);
    seededReelId = doc._id.toString();
  } catch (err) {
    console.warn('[api.test.js] Local MongoDB unavailable, skipping DB integration checks:', err.message);
  }
});

afterAll(async () => {
  if (dbConnected) {
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
  }
});

describe('Express 5 + Mongoose 8 Backend Contracts (HW1, HW2, HW3)', () => {
  it('verifyFirebaseToken blocks unauthenticated or forged Bearer chat & appeal writes with HTTP 401', async () => {
    const app = createApp({ enableRateLimit: false });

    const resMissing = await request(app)
      .post('/api/v2/chat/appeal-hub/messages')
      .send({ text: 'Unauthorized attempt' });
    expect(resMissing.status).toBe(401);
    expect(resMissing.body.error).toMatch(/Missing token/i);

    const resInvalid = await request(app)
      .post('/api/v2/chat/appeal-hub/messages')
      .set('Authorization', 'Bearer forged.invalid.token')
      .send({ text: 'Forged token attempt' });
    expect(resInvalid.status).toBe(401);

    const resAppealMissing = await request(app)
      .post('/api/v2/appeals/draft')
      .send({
        reelId: seededReelId || '66f1a0000000000000000101',
        player: 'Himass',
        summary: 'Attempted unauthenticated appeal draft mutation.',
        requestedAction: 'handcam-audit',
        consentConfirmed: true
      });
    expect(resAppealMissing.status).toBe(401);
  });

  it('enforces atomic $inc under concurrent distinct voters and HTTP 409 E11000 idempotency on duplicate votes', async () => {
    if (!dbConnected) return;
    const app = createApp({ enableRateLimit: false });

    const beforeDoc = await EvidenceReel.findById(seededReelId).lean();
    const initialEndorsements = beforeDoc.endorsements;

    // 1. Concurrency stress test: 15 distinct voters clicking simultaneously -> EXACT +15
    const distinctResponses = await Promise.all(
      Array.from({ length: 15 }, (_, idx) =>
        request(app)
          .patch(`/api/v2/reels/${seededReelId}/endorse`)
          .set('X-Voter-Id', `concurrent-voter-${idx}`)
      )
    );
    expect(distinctResponses.every((r) => r.status === 200)).toBe(true);

    const afterDistinct = await EvidenceReel.findById(seededReelId).lean();
    expect(afterDistinct.endorsements).toBe(initialEndorsements + 15);

    // 2. Idempotency race test: 5 simultaneous clicks from SAME voter -> 1x 200 OK + 4x 409 Conflict (E11000) -> EXACT +1
    const duplicateResponses = await Promise.all(
      Array.from({ length: 5 }, () =>
        request(app)
          .patch(`/api/v2/reels/${seededReelId}/endorse`)
          .set('X-Voter-Id', 'same-voter-race-check')
      )
    );

    const okCount = duplicateResponses.filter((r) => r.status === 200).length;
    const conflictCount = duplicateResponses.filter((r) => r.status === 409 && r.body.code === 'E11000').length;
    expect(okCount).toBe(1);
    expect(conflictCount).toBe(4);

    const afterDuplicate = await EvidenceReel.findById(seededReelId).lean();
    expect(afterDuplicate.endorsements).toBe(initialEndorsements + 16);

    // 3. Explicit POST /api/v2/reels/:id/signatures also rejects duplicate with HTTP 409
    const sigDup = await request(app)
      .post(`/api/v2/reels/${seededReelId}/signatures`)
      .set('X-Voter-Id', 'same-voter-race-check');
    expect(sigDup.status).toBe(409);
  });

  it('serves telemetry & ban-timeline endpoints and persists authenticated chat messages with sanitization', async () => {
    if (!dbConnected) return;
    const fakeAuth = (req, _res, next) => {
      req.user = { uid: 'test-uid-01', name: 'Verified Analyst' };
      next();
    };
    const app = createApp({ authMiddleware: fakeAuth, enableRateLimit: false });

    const telemetryRes = await request(app).get(`/api/v2/reels/${seededReelId}/telemetry`);
    expect(telemetryRes.status).toBe(200);
    expect(telemetryRes.body.badgeState).toBe('NOMINAL');
    expect(telemetryRes.body.fps).toBe(60);

    const banRes = await request(app).get(`/api/v2/reels/${seededReelId}/ban-timeline`);
    expect(banRes.status).toBe(200);
    expect(banRes.body.banTimeline.banDate).toBe('2026-09-23');

    const chatRes = await request(app)
      .post('/api/v2/chat/hen-ho-nhung-khong-yeu/messages')
      .send({ text: 'Hello <script>alert(1)</script> from tactical room' });
    expect(chatRes.status).toBe(201);
    expect(chatRes.body.text).toContain('[blocked-script]');
    expect(chatRes.body.roomId).toBe('hen-ho-nhung-khong-yeu');
  });
});
