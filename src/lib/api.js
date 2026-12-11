import { getFreshIdToken } from './firebase.js';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function getOrCreateVoterId() {
  const storageKey = 'uits3t_lab5_voter_id';
  try {
    let existing = window.localStorage.getItem(storageKey);
    if (!existing) {
      existing = `voter-${crypto.randomUUID()}`;
      window.localStorage.setItem(storageKey, existing);
    }
    return existing;
  } catch {
    return 'voter-ephemeral';
  }
}

async function request(path, { method = 'GET', body, signal, requireAuth = false } = {}) {
  const headers = {
    Accept: 'application/json',
    'X-Voter-Id': getOrCreateVoterId()
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const token = await getFreshIdToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  } else if (requireAuth) {
    throw new Error('Authentication required: sign in with Google (Firebase v10+) first.');
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(data.error || `Request failed with HTTP ${response.status}`);
    err.status = response.status;
    err.code = data.code;
    err.payload = data;
    throw err;
  }

  return data;
}

export const api = {
  getReels({ signal } = {}) {
    return request('/api/v2/reels', { signal });
  },

  getReelTelemetry(reelId, { signal } = {}) {
    return request(`/api/v2/reels/${encodeURIComponent(reelId)}/telemetry`, { signal });
  },

  getBanTimeline(reelId, { signal } = {}) {
    return request(`/api/v2/reels/${encodeURIComponent(reelId)}/ban-timeline`, { signal });
  },

  endorseReel(reelId) {
    return request(`/api/v2/reels/${encodeURIComponent(reelId)}/endorse`, {
      method: 'PATCH'
    });
  },

  getRoomMessages(roomId, { signal } = {}) {
    return request(`/api/v2/chat/${encodeURIComponent(roomId)}/messages`, { signal });
  },

  postChatMessage(roomId, payload) {
    return request(`/api/v2/chat/${encodeURIComponent(roomId)}/messages`, {
      method: 'POST',
      body: payload,
      requireAuth: true
    });
  },

  draftAppeal(payload) {
    return request('/api/v2/appeals/draft', {
      method: 'POST',
      body: payload,
      requireAuth: true
    });
  },

  getHealth({ signal } = {}) {
    return request('/api/v2/health', { signal });
  }
};
