import mongoose from 'mongoose';

const telemetrySampleSchema = new mongoose.Schema(
  {
    frame: { type: Number, required: true },
    fps: { type: Number, required: true },
    recoilDeg: { type: Number, required: true },
    offsetMs: { type: Number, required: true }
  },
  { _id: false }
);

const banTimelineSchema = new mongoose.Schema(
  {
    banDate: { type: String, required: true, default: '2026-09-23' },
    serverLogTimestamp: { type: String, required: true },
    handcamTimestamp: { type: String, required: true },
    deltaMs: { type: Number, required: true, default: 0 },
    officialReason: { type: String, required: true },
    handcamFinding: { type: String, required: true },
    matchId: { type: String, required: true }
  },
  { _id: false }
);

const evidenceReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    player: { type: String, required: true, enum: ['Himass', 'TanVuu'], index: true },
    tournamentStage: { type: String, required: true, trim: true, index: true },
    weapon: { type: String, required: true, trim: true, default: 'Beryl M762' },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    videoUrl: { type: String, required: true },
    fps: { type: Number, required: true, default: 60, min: 1 },
    verticalRecoilDeg: { type: Number, required: true },
    syncOffsetMs: { type: Number, required: true, default: 0 },
    zone: { type: String, required: true, default: 'APAC-SG' },
    endorsements: { type: Number, default: 0, min: 0 },
    banTimeline: { type: banTimelineSchema, required: true },
    telemetrySamples: { type: [telemetrySampleSchema], default: [] }
  },
  { timestamps: true }
);

// High-performance compound index matching Slide 25 contract
evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });

export const EvidenceReel =
  mongoose.models.EvidenceReel || mongoose.model('EvidenceReel', evidenceReelSchema);
