import { useEffect } from 'react';
import { api } from '../lib/api.js';
import { useAppDispatch } from '../context/AppProvider.jsx';

/**
 * Fetches evidence reels from Express 5 API with strict AbortController teardown.
 * Falls back cleanly to grounded seed data when backend is offline during static preview.
 */
export function useEvidenceFeed() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const controller = new AbortController();

    async function loadReels() {
      try {
        const data = await api.getReels({ signal: controller.signal });
        if (Array.isArray(data.reels) && data.reels.length > 0) {
          dispatch({
            type: 'SET_EVIDENCE_LIST',
            payload: { reels: data.reels, source: 'mongodb' }
          });
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        // Keep seeded #JusticeForHimassTanVuu dataset active in preview mode
      }
    }

    loadReels();
    return () => controller.abort();
  }, [dispatch]);
}
