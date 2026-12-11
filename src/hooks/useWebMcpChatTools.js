import { useEffect } from 'react';
import { useAppDispatch } from '../context/AppProvider.jsx';
import { api } from '../lib/api.js';
import {
  assertNoPromptInjection,
  sendSupportMessageSchema
} from '../agent/promptGuard.js';
import {
  registerWebMcpTool,
  requireHumanConsent,
  unregisterWebMcpTool
} from '../agent/webmcpRegistry.js';

/**
 * Exercise 3.2 & Sprint 3 Code Contract (Slide 16 & Slide 27):
 * Registers mutating `sendSupportMessage` tool on navigator.modelContext
 * with mandatory Human-in-the-Loop consent via client.requestUserInteraction()
 * and guaranteed unregisterTool('sendSupportMessage') teardown on unmount.
 */
export function useWebMcpChatTools() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    registerWebMcpTool({
      name: 'sendSupportMessage',
      description: 'Post verified telemetry appeal message to a public real-time chat room',
      readOnlyHint: false,
      parameters: {
        type: 'object',
        required: ['roomId', 'message'],
        properties: {
          roomId: { type: 'string', enum: ['appeal-hub', 'hen-ho-nhung-khong-yeu'] },
          message: { type: 'string', minLength: 1, maxLength: 500 }
        }
      },
      execute: async (rawParams = {}, runtimeClient = null) => {
        const parsed = sendSupportMessageSchema.parse(rawParams);
        const safeMessage = assertNoPromptInjection(parsed.message, 'message');

        // Mandatory Human Confirmation Gate prior to executing network mutation
        await requireHumanConsent(
          {
            toolName: 'sendSupportMessage',
            reason: `Confirm posting public message to room ${parsed.roomId}`,
            prompt: `Post public appeal to room ${parsed.roomId}: "${safeMessage}"?`,
            payload: { roomId: parsed.roomId, message: safeMessage }
          },
          runtimeClient
        );

        let created;
        try {
          created = await api.postChatMessage(parsed.roomId, {
            text: safeMessage,
            role: 'agent-assisted',
            agentAssisted: true
          });
        } catch (err) {
          if (err?.status === 400) throw err;
          created = {
            _id: `local-mcp-msg-${Date.now()}`,
            roomId: parsed.roomId,
            senderUid: 'agent-assisted-local',
            senderName: 'WebMCP Copilot (User Approved)',
            role: 'agent-assisted',
            text: safeMessage,
            agentAssisted: true,
            persistedToServer: false,
            note: err?.message,
            createdAt: new Date().toISOString()
          };
        }

        dispatch({ type: 'APPEND_MESSAGE', payload: created });
        dispatch({
          type: 'LOG_MCP_EVENT',
          payload: {
            id: `sendSupportMessage-${Date.now()}`,
            tool: 'sendSupportMessage',
            status: 'approved',
            summary: `User approved post to #${parsed.roomId}`,
            timestamp: new Date().toISOString()
          }
        });

        return created;
      }
    });

    return () => {
      unregisterWebMcpTool('sendSupportMessage');
    };
  }, [dispatch]);
}
