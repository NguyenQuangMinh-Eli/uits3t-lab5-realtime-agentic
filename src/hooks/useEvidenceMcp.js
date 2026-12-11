import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx';
import { api } from '../lib/api.js';
import { classifyFpsBadge } from '../components/RecoilTelemetryHud.jsx';
import {
  assertNoPromptInjection,
  compareBanTimelineSchema,
  draftCommunityAppealSchema,
  queryEvidenceTelemetrySchema,
  searchEvidenceClipsSchema
} from '../agent/promptGuard.js';
import {
  registerWebMcpTool,
  requireHumanConsent,
  unregisterWebMcpTool
} from '../agent/webmcpRegistry.js';

/**
 * Exercise 3.1 & Homework 2 Hook:
 * Registers read-only telemetry tools + consent-gated mutating draftCommunityAppeal tool
 * on browser-native navigator.modelContext with strict unregisterTool() cleanup on unmount.
 */
export function useEvidenceMcp() {
  const { evidenceList } = useAppState();
  const dispatch = useAppDispatch();
  const latestEvidenceRef = useRef(evidenceList);
  latestEvidenceRef.current = evidenceList;

  useEffect(() => {
    const logEvent = (tool, status, summary) => {
      dispatch({
        type: 'LOG_MCP_EVENT',
        payload: {
          id: `${tool}-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
          tool,
          status,
          summary,
          timestamp: new Date().toISOString()
        }
      });
    };

    // 1. searchEvidenceClips [readOnlyHint: true] — Exercise 3.1
    registerWebMcpTool({
      name: 'searchEvidenceClips',
      description: 'Query FPS telemetry and handcam clips by player (Himass | TanVuu) or keyword',
      readOnlyHint: true,
      parameters: {
        type: 'object',
        properties: {
          player: { type: 'string', enum: ['', 'Himass', 'TanVuu'] },
          stage: { type: 'string' },
          query: { type: 'string' }
        }
      },
      execute: async (rawParams = {}) => {
        const { player, stage, query } = searchEvidenceClipsSchema.parse(rawParams);
        const q = query.toLowerCase();
        const matches = latestEvidenceRef.current
          .filter((clip) => {
            if (player && clip.player !== player) return false;
            if (stage && clip.tournamentStage !== stage) return false;
            if (q && !`${clip.title} ${clip.weapon} ${clip.description}`.toLowerCase().includes(q)) {
              return false;
            }
            return true;
          })
          .map((clip) => ({
            reelId: clip._id,
            title: clip.title,
            player: clip.player,
            stage: clip.tournamentStage,
            fps: clip.fps,
            badgeState: classifyFpsBadge(clip.fps),
            endorsements: clip.endorsements
          }));

        logEvent('searchEvidenceClips', 'ok', `Returned ${matches.length} clips (player=${player || 'all'})`);
        return { count: matches.length, clips: matches };
      }
    });

    // 2. queryEvidenceTelemetry [readOnlyHint: true] — Homework 2
    registerWebMcpTool({
      name: 'queryEvidenceTelemetry',
      description: 'Inspects fps stability, vertical weapon recoil angle (deg) & audio-video desync offset',
      readOnlyHint: true,
      parameters: {
        type: 'object',
        required: ['reelId'],
        properties: {
          reelId: { type: 'string' }
        }
      },
      execute: async (rawParams = {}) => {
        const { reelId } = queryEvidenceTelemetrySchema.parse(rawParams);
        let result;
        try {
          result = await api.getReelTelemetry(reelId);
        } catch {
          const clip = latestEvidenceRef.current.find((c) => c._id === reelId);
          if (!clip) throw new Error(`Reel "${reelId}" not found`);
          result = {
            reelId: clip._id,
            title: clip.title,
            player: clip.player,
            weapon: clip.weapon,
            zone: clip.zone,
            fps: clip.fps,
            verticalRecoilDeg: clip.verticalRecoilDeg,
            syncOffsetMs: clip.syncOffsetMs,
            frameDeltaMs: Number((1000 / clip.fps).toFixed(2)),
            badgeState: classifyFpsBadge(clip.fps),
            samples: clip.telemetrySamples || []
          };
        }
        logEvent('queryEvidenceTelemetry', 'ok', `Inspected ${result.player} (${result.badgeState}, ${result.fps}fps)`);
        return result;
      }
    });

    // 3. compareBanTimeline [readOnlyHint: true] — Homework 2
    registerWebMcpTool({
      name: 'compareBanTimeline',
      description: 'Compares KRAFTON Sept 23, 2026 official server ban log timestamps against 60fps handcam POV proof',
      readOnlyHint: true,
      parameters: {
        type: 'object',
        required: ['reelId'],
        properties: {
          reelId: { type: 'string' }
        }
      },
      execute: async (rawParams = {}) => {
        const { reelId } = compareBanTimelineSchema.parse(rawParams);
        let result;
        try {
          result = await api.getBanTimeline(reelId);
        } catch {
          const clip = latestEvidenceRef.current.find((c) => c._id === reelId);
          if (!clip) throw new Error(`Reel "${reelId}" not found`);
          result = {
            reelId: clip._id,
            player: clip.player,
            tournamentStage: clip.tournamentStage,
            fps: clip.fps,
            badgeState: classifyFpsBadge(clip.fps),
            banTimeline: clip.banTimeline
          };
        }
        logEvent(
          'compareBanTimeline',
          'ok',
          `Compared ${result.banTimeline?.matchId || reelId} (delta=${result.banTimeline?.deltaMs ?? 0}ms)`
        );
        return result;
      }
    });

    // 4. draftCommunityAppeal [readOnlyHint: false] — Homework 2 Mutating Tool with Consent Gate
    registerWebMcpTool({
      name: 'draftCommunityAppeal',
      description: 'Validates and stages a structured community appeal payload (requires human approval)',
      readOnlyHint: false,
      parameters: {
        type: 'object',
        required: ['reelId', 'player', 'summary', 'requestedAction'],
        properties: {
          reelId: { type: 'string' },
          player: { type: 'string', enum: ['Himass', 'TanVuu'] },
          summary: { type: 'string', minLength: 20, maxLength: 600 },
          requestedAction: {
            type: 'string',
            enum: ['handcam-audit', 'ban-review', 'telemetry-release']
          }
        }
      },
      execute: async (rawParams = {}, runtimeClient = null) => {
        const parsed = draftCommunityAppealSchema.parse(rawParams);
        const safeSummary = assertNoPromptInjection(parsed.summary, 'summary');

        // MANDATORY Human-in-the-Loop Consent Gate BEFORE any state mutation or network request
        await requireHumanConsent(
          {
            toolName: 'draftCommunityAppeal',
            reason: `Stage formal ${parsed.requestedAction} appeal for ${parsed.player}`,
            prompt: `Confirm staging community appeal for ${parsed.player} (${parsed.requestedAction}): "${safeSummary}"?`,
            payload: { ...parsed, summary: safeSummary }
          },
          runtimeClient
        );

        let staged;
        try {
          staged = await api.draftAppeal({
            ...parsed,
            summary: safeSummary,
            consentConfirmed: true
          });
        } catch (err) {
          // If backend or Firebase auth is offline in preview, stage locally after explicit consent
          if (err?.status === 400 || err?.status === 404) throw err;
          const clip = latestEvidenceRef.current.find((c) => c._id === parsed.reelId);
          staged = {
            _id: `local-draft-${Date.now()}`,
            ...parsed,
            summary: safeSummary,
            verifiedTelemetry: clip
              ? {
                  fps: clip.fps,
                  verticalRecoilDeg: clip.verticalRecoilDeg,
                  syncOffsetMs: clip.syncOffsetMs,
                  badgeState: classifyFpsBadge(clip.fps)
                }
              : null,
            consentConfirmed: true,
            persistedToServer: false,
            note: err?.message || 'Staged locally in preview mode',
            createdAt: new Date().toISOString()
          };
        }

        dispatch({ type: 'ADD_APPEAL_DRAFT', payload: staged });
        logEvent('draftCommunityAppeal', 'approved', `User approved & staged appeal for ${parsed.player}`);
        return staged;
      }
    });

    // Strict lifecycle teardown prevents ghost tool registrations
    return () => {
      unregisterWebMcpTool('searchEvidenceClips');
      unregisterWebMcpTool('queryEvidenceTelemetry');
      unregisterWebMcpTool('compareBanTimeline');
      unregisterWebMcpTool('draftCommunityAppeal');
    };
  }, [dispatch]);
}
