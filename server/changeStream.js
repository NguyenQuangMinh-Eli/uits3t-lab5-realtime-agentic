import { Message } from './models/Message.js';
import { EvidenceReel } from './models/EvidenceReel.js';
import { getPusherClient } from './config/pusher.js';
import { checkReplicaSetSupport } from './config/db.js';

const MAX_BACKOFF_MS = 30000;

/**
 * Resilient MongoDB Change Streams -> Pusher Real-Time Broadcaster
 * Watches:
 *  1. Message inserts -> `room-${doc.roomId}` event `chat-message` (with full _id for stable React keys)
 *  2. EvidenceReel inserts/updates -> `room-telemetry` event `evidence-updated`
 */
export async function startChangeStreams() {
  const replicaStatus = await checkReplicaSetSupport();
  if (!replicaStatus.supported) {
    console.warn(
      '[ChangeStream] MongoDB is NOT running as a Replica Set. Change Streams require a Replica Set ' +
        '(MongoDB Atlas M0 or local mongod --replSet rs0 / docker compose up -d). ' +
        'Streams paused until connected to a Replica Set.'
    );
    return { active: false, close: async () => {} };
  }

  const pusher = getPusherClient();
  let closed = false;
  let messageStream = null;
  let reelStream = null;
  let reconnectTimer = null;
  let attempt = 0;

  function scheduleReconnect(source, err) {
    if (closed) return;
    attempt += 1;
    const delay = Math.min(1000 * 2 ** (attempt - 1), MAX_BACKOFF_MS);
    console.error(`[ChangeStream:${source}] Stream error, reconnecting in ${delay}ms:`, err?.message || err);
    clearTimeout(reconnectTimer);
    reconnectTimer = setTimeout(() => {
      if (!closed) openStreams();
    }, delay);
  }

  function openStreams() {
    try {
      messageStream?.removeAllListeners();
      messageStream?.close().catch(() => {});
      reelStream?.removeAllListeners();
      reelStream?.close().catch(() => {});

      messageStream = Message.watch([{ $match: { operationType: 'insert' } }]);

      messageStream.on('change', async (change) => {
        attempt = 0;
        const doc = change.fullDocument;
        if (!doc) return;
        try {
          await pusher.trigger(`room-${doc.roomId}`, 'chat-message', {
            _id: doc._id.toString(),
            roomId: doc.roomId,
            text: doc.text,
            senderUid: doc.senderUid,
            senderName: doc.senderName,
            senderPhoto: doc.senderPhoto || '',
            role: doc.role,
            agentAssisted: Boolean(doc.agentAssisted),
            createdAt: doc.createdAt
          });
        } catch (triggerErr) {
          console.error('[ChangeStream:message] Pusher broadcast failed:', triggerErr?.message);
        }
      });

      messageStream.on('error', (err) => scheduleReconnect('message', err));

      reelStream = EvidenceReel.watch([], { fullDocument: 'updateLookup' });

      reelStream.on('change', async (change) => {
        attempt = 0;
        const { operationType, fullDocument } = change;
        if (!fullDocument || !['insert', 'update', 'replace'].includes(operationType)) return;
        try {
          await pusher.trigger('room-telemetry', 'evidence-updated', {
            operationType,
            document: {
              ...fullDocument,
              _id: fullDocument._id.toString()
            }
          });
        } catch (triggerErr) {
          console.error('[ChangeStream:reel] Pusher broadcast failed:', triggerErr?.message);
        }
      });

      reelStream.on('error', (err) => scheduleReconnect('reel', err));

      console.info(`[ChangeStream] Active on Replica Set "${replicaStatus.setName}" (Message + EvidenceReel).`);
    } catch (err) {
      scheduleReconnect('init', err);
    }
  }

  openStreams();

  return {
    active: true,
    replicaSet: replicaStatus.setName,
    async close() {
      closed = true;
      clearTimeout(reconnectTimer);
      await Promise.allSettled([
        messageStream?.close(),
        reelStream?.close()
      ]);
    }
  };
}
