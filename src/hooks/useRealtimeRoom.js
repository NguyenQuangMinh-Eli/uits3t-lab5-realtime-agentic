import { useEffect } from 'react';
import Pusher from 'pusher-js';
import { useAppDispatch } from '../context/AppProvider.jsx';

function isPusherEnvConfigured(key, cluster) {
  return Boolean(key && cluster && !key.startsWith('your_') && !cluster.startsWith('your_'));
}

/**
 * Exercise 2.1 & Sprint 3 Code Contract (Slides 13 & 26):
 * Leak-Free Real-Time Room Hook
 * - Strict dependency array: [roomId, dispatch] — NEVER [messages]
 * - Uses VITE_PUSHER_KEY & VITE_PUSHER_CLUSTER from import.meta.env (zero hardcoded keys)
 * - Mandatory full teardown: channel.unbind_all() + pusher.unsubscribe() + pusher.disconnect()
 * - Maintains exactly 1 active WebSocket connection across 20+ chat messages
 */
export function useRealtimeRoom(
  roomId,
  { PusherClient = Pusher, key = import.meta.env.VITE_PUSHER_KEY, cluster = import.meta.env.VITE_PUSHER_CLUSTER } = {}
) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!roomId) return undefined;

    if (!isPusherEnvConfigured(key, cluster)) {
      dispatch({
        type: 'SET_WS_STATUS',
        payload: {
          state: 'unconfigured',
          activeConnections: 0,
          roomId
        }
      });
      return undefined;
    }

    const pusher = new PusherClient(key, {
      cluster,
      forceTLS: true
    });

    const roomChannelName = `room-${roomId}`;
    const roomChannel = pusher.subscribe(roomChannelName);
    const telemetryChannel = pusher.subscribe('room-telemetry');

    const handleIncomingMessage = (data) => {
      dispatch({ type: 'APPEND_MESSAGE', payload: data });
    };

    const handleEvidenceUpdate = (payload) => {
      if (payload?.document?._id) {
        dispatch({ type: 'UPSERT_EVIDENCE_REEL', payload: payload.document });
      }
    };

    roomChannel.bind('chat-message', handleIncomingMessage);
    roomChannel.bind('new-message', handleIncomingMessage);
    telemetryChannel.bind('evidence-updated', handleEvidenceUpdate);

    dispatch({
      type: 'SET_WS_STATUS',
      payload: {
        state: 'connected',
        activeConnections: 1,
        roomId
      }
    });

    // Mandatory Teardown: prevents socket accumulation & memory leaks
    return () => {
      roomChannel.unbind_all();
      telemetryChannel.unbind_all();
      pusher.unsubscribe(roomChannelName);
      pusher.unsubscribe('room-telemetry');
      pusher.disconnect();
      dispatch({
        type: 'SET_WS_STATUS',
        payload: {
          state: 'disconnected',
          activeConnections: 0,
          roomId
        }
      });
    };
  }, [roomId, dispatch, PusherClient, key, cluster]); // Strict dependencies — NO [messages] state array
}
