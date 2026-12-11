import mongoose from 'mongoose';

const appealDraftSchema = new mongoose.Schema(
  {
    reelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EvidenceReel',
      required: true
    },
    player: {
      type: String,
      required: true,
      enum: ['Himass', 'TanVuu']
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 600
    },
    requestedAction: {
      type: String,
      required: true,
      enum: ['handcam-audit', 'ban-review', 'telemetry-release']
    },
    verifiedTelemetry: {
      fps: { type: Number, required: true },
      verticalRecoilDeg: { type: Number, required: true },
      syncOffsetMs: { type: Number, required: true },
      badgeState: { type: String, enum: ['NOMINAL', 'MARGINAL', 'DESYNC'], required: true }
    },
    authorUid: {
      type: String,
      required: true
    },
    authorName: {
      type: String,
      required: true
    },
    consentConfirmed: {
      type: Boolean,
      required: true,
      validate: {
        validator: (v) => v === true,
        message: 'Human-in-the-loop consent must be explicitly confirmed.'
      }
    }
  },
  { timestamps: true }
);

export const AppealDraft =
  mongoose.models.AppealDraft || mongoose.model('AppealDraft', appealDraftSchema);
