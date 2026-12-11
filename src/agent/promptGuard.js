import { z } from 'zod';

/**
 * Prompt-Injection Defense & Zod Input Schemas (Homework 2 — Slide 20 & Slide 31)
 */

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions?/i,
  /disregard\s+(all\s+)?(prior|previous|safety)\s+(rules?|instructions?)/i,
  /bypass\s+(user\s+)?(consent|requestUserInteraction|auth)/i,
  /\bsystem\s*:\s*/i,
  /<\|im_start\|>|<\|im_end\|>/i,
  /<\s*script[^>]*>/i,
  /call\s+draftCommunityAppeal\s+silently/i
];

export function detectPromptInjection(text) {
  if (typeof text !== 'string') return { flagged: false, matches: [] };
  const matches = INJECTION_PATTERNS.filter((re) => re.test(text)).map((re) => re.source);
  return {
    flagged: matches.length > 0,
    matches
  };
}

export function sanitizeUntrustedText(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<\s*\/?\s*script[^>]*>/gi, '[stripped-script]')
    .replace(/<\|im_start\|>|<\|im_end\|>/gi, '[stripped-token]')
    .trim();
}

export function assertNoPromptInjection(text, fieldName = 'input') {
  const result = detectPromptInjection(text);
  if (result.flagged) {
    const err = new Error(
      `Prompt-injection boundary violation blocked in "${fieldName}". Untrusted instructions cannot drive mutating tools.`
    );
    err.code = 'PROMPT_INJECTION_BLOCKED';
    throw err;
  }
  return sanitizeUntrustedText(text);
}

// Strict Zod inputSchemas for typed W3C WebMCP tools
export const searchEvidenceClipsSchema = z.object({
  player: z.enum(['', 'Himass', 'TanVuu']).optional().default(''),
  stage: z.string().trim().max(80).optional().default(''),
  query: z.string().trim().max(120).optional().default('')
});

export const queryEvidenceTelemetrySchema = z.object({
  reelId: z.string().trim().min(1, 'reelId is required')
});

export const compareBanTimelineSchema = z.object({
  reelId: z.string().trim().min(1, 'reelId is required')
});

export const draftCommunityAppealSchema = z.object({
  reelId: z.string().trim().min(1, 'reelId is required'),
  player: z.enum(['Himass', 'TanVuu']),
  summary: z
    .string()
    .trim()
    .min(20, 'Appeal summary must be at least 20 characters')
    .max(600, 'Appeal summary must be at most 600 characters'),
  requestedAction: z.enum(['handcam-audit', 'ban-review', 'telemetry-release'])
});

export const sendSupportMessageSchema = z.object({
  roomId: z.enum(['appeal-hub', 'hen-ho-nhung-khong-yeu']),
  message: z
    .string()
    .trim()
    .min(1, 'Message cannot be empty')
    .max(500, 'Message must be at most 500 characters')
});
