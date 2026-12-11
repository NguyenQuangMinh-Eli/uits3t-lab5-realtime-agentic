import express from 'express';
import { z } from 'zod';
import { ALLOWED_ROOMS, Message } from '../models/Message.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';

const createMessageSchema = z.object({
  text: z.string().trim().min(1, 'Message text cannot be empty').max(1000, 'Message too long'),
  role: z.enum(['community', 'analyst', 'moderator', 'agent-assisted']).optional(),
  agentAssisted: z.boolean().optional()
});

function sanitizeChatText(raw) {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<\s*\/?\s*script[^>]*>/gi, '[blocked-script]')
    .trim();
}

export function createChatRouter(authMiddleware = verifyFirebaseToken) {
  const router = express.Router();

  // GET /api/v2/chat/:roomId/messages — Read room message history
  router.get('/:roomId/messages', async (req, res) => {
    const { roomId } = req.params;
    if (!ALLOWED_ROOMS.includes(roomId)) {
      return res.status(400).json({
        error: `Unsupported room "${roomId}". Allowed rooms: ${ALLOWED_ROOMS.join(', ')}`
      });
    }

    const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
    const messages = await Message.find({ roomId })
      .sort({ createdAt: 1 })
      .limit(limit)
      .lean();

    res.status(200).json({
      roomId,
      count: messages.length,
      messages
    });
  });

  // POST /api/v2/chat/:roomId/messages — Protected by Firebase v10+ Bearer token guard
  router.post('/:roomId/messages', authMiddleware, async (req, res) => {
    const { roomId } = req.params;
    if (!ALLOWED_ROOMS.includes(roomId)) {
      return res.status(400).json({
        error: `Unsupported room "${roomId}". Allowed rooms: ${ALLOWED_ROOMS.join(', ')}`
      });
    }

    const parsed = createMessageSchema.parse(req.body);
    const sanitizedText = sanitizeChatText(parsed.text);
    if (!sanitizedText) {
      return res.status(400).json({ error: 'Message content cannot be empty after sanitization' });
    }

    const created = await Message.create({
      roomId,
      senderUid: req.user.uid,
      senderName: req.user.name || req.user.email?.split('@')[0] || 'Verified Reviewer',
      senderPhoto: req.user.picture || '',
      role: parsed.agentAssisted ? 'agent-assisted' : parsed.role || 'community',
      text: sanitizedText,
      agentAssisted: Boolean(parsed.agentAssisted)
    });

    res.status(201).json(created);
  });

  return router;
}

export default createChatRouter();
