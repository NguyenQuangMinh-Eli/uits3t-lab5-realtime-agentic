import Pusher from 'pusher';

let cachedClient = null;

function isPlaceholder(val) {
  return !val || val.startsWith('your_');
}

export function isPusherConfigured() {
  return (
    !isPlaceholder(process.env.PUSHER_APP_ID) &&
    !isPlaceholder(process.env.PUSHER_KEY) &&
    !isPlaceholder(process.env.PUSHER_SECRET) &&
    !isPlaceholder(process.env.PUSHER_CLUSTER)
  );
}

export function getPusherClient() {
  if (cachedClient) return cachedClient;

  if (!isPusherConfigured()) {
    return {
      isMock: true,
      async trigger(channel, event, payload) {
        if (process.env.NODE_ENV !== 'test') {
          console.info(`[Pusher:dry-run] channel=${channel} event=${event} id=${payload?._id || 'n/a'}`);
        }
        return { dryRun: true };
      }
    };
  }

  cachedClient = new Pusher({
    appId: process.env.PUSHER_APP_ID,
    key: process.env.PUSHER_KEY,
    secret: process.env.PUSHER_SECRET,
    cluster: process.env.PUSHER_CLUSTER,
    useTLS: true
  });

  return cachedClient;
}
