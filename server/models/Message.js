import mongoose from 'mongoose';

export const ALLOWED_ROOMS = ['appeal-hub', 'hen-ho-nhung-khong-yeu'];

const messageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      enum: ALLOWED_ROOMS,
      index: true
    },
    senderUid: {
      type: String,
      required: true,
      trim: true
    },
    senderName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },
    senderPhoto: {
      type: String,
      default: ''
    },
    role: {
      type: String,
      enum: ['community', 'analyst', 'moderator', 'agent-assisted'],
      default: 'community'
    },
    text: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 1000
    },
    agentAssisted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

messageSchema.index({ roomId: 1, createdAt: 1 });

export const Message =
  mongoose.models.Message || mongoose.model('Message', messageSchema);
