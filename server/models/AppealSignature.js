import mongoose from 'mongoose';

const appealSignatureSchema = new mongoose.Schema(
  {
    reelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EvidenceReel',
      required: true
    },
    voterHash: {
      type: String,
      required: true,
      trim: true
    },
    signerUid: {
      type: String,
      default: 'community-anon'
    }
  },
  { timestamps: true }
);

// Compound unique index enforcing exact-once mathematical idempotency (E11000 -> HTTP 409)
appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const AppealSignature =
  mongoose.models.AppealSignature ||
  mongoose.model('AppealSignature', appealSignatureSchema);
