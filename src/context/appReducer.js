import { SEED_REELS, SEED_MESSAGES } from '../lib/seedData.js';

export const initialState = {
  theme: 'dark',
  activeTab: 'evidence',
  activeRoom: 'appeal-hub',
  evidenceList: SEED_REELS,
  evidenceSource: 'seed',
  selectedReelId: SEED_REELS[0]._id,
  endorsedIds: [],
  filterTag: '',
  stageFilter: '',
  searchQuery: '',
  currentPage: 1,
  pageSize: 6,
  messagesByRoom: {
    'appeal-hub': SEED_MESSAGES.filter((m) => m.roomId === 'appeal-hub'),
    'hen-ho-nhung-khong-yeu': SEED_MESSAGES.filter((m) => m.roomId === 'hen-ho-nhung-khong-yeu')
  },
  wsStatus: {
    state: 'idle',
    activeConnections: 0,
    messagesReceived: 0,
    roomId: 'appeal-hub'
  },
  authUser: null,
  appealDrafts: [],
  mcpLogs: []
};

/**
 * Pure React 19 Reducer (Exercise 0.1 & Slide 23 Contract)
 * Zero side effects: no DOM mutations, no network requests, no impure globals.
 */
export function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return {
        ...state,
        theme: state.theme === 'dark' ? 'light' : 'dark'
      };

    case 'SET_THEME':
      return {
        ...state,
        theme: action.payload === 'light' ? 'light' : 'dark'
      };

    case 'SET_ACTIVE_TAB':
      return {
        ...state,
        activeTab: action.payload
      };

    case 'SET_ACTIVE_ROOM':
      return {
        ...state,
        activeRoom: action.payload
      };

    case 'SET_EVIDENCE_LIST': {
      const nextList = Array.isArray(action.payload?.reels) ? action.payload.reels : [];
      const firstId = nextList[0]?._id || state.selectedReelId;
      return {
        ...state,
        evidenceList: nextList,
        evidenceSource: action.payload?.source || 'api',
        selectedReelId: nextList.some((r) => r._id === state.selectedReelId)
          ? state.selectedReelId
          : firstId
      };
    }

    case 'UPSERT_EVIDENCE_REEL': {
      const updated = action.payload;
      if (!updated?._id) return state;
      const exists = state.evidenceList.some((item) => item._id === updated._id);
      return {
        ...state,
        evidenceList: exists
          ? state.evidenceList.map((item) =>
              item._id === updated._id ? { ...item, ...updated } : item
            )
          : [updated, ...state.evidenceList]
      };
    }

    case 'MARK_REEL_ENDORSED': {
      const id = action.payload;
      if (!id || state.endorsedIds.includes(id)) return state;
      return {
        ...state,
        endorsedIds: [...state.endorsedIds, id]
      };
    }

    case 'SELECT_REEL':
      return {
        ...state,
        selectedReelId: action.payload
      };

    case 'SET_FILTER_TAG':
      return {
        ...state,
        filterTag: action.payload,
        currentPage: 1
      };

    case 'SET_STAGE_FILTER':
      return {
        ...state,
        stageFilter: action.payload,
        currentPage: 1
      };

    case 'SET_SEARCH_QUERY':
      return {
        ...state,
        searchQuery: action.payload,
        currentPage: 1
      };

    case 'SET_PAGE':
      return {
        ...state,
        currentPage: Math.max(1, Number(action.payload) || 1)
      };

    case 'SET_ROOM_MESSAGES': {
      const { roomId, messages } = action.payload || {};
      if (!roomId || !Array.isArray(messages)) return state;
      return {
        ...state,
        messagesByRoom: {
          ...state.messagesByRoom,
          [roomId]: messages
        }
      };
    }

    case 'APPEND_MESSAGE': {
      const msg = action.payload;
      if (!msg?.roomId || !msg?._id) return state;
      const existing = state.messagesByRoom[msg.roomId] || [];
      if (existing.some((item) => item._id === msg._id)) {
        return state;
      }
      return {
        ...state,
        messagesByRoom: {
          ...state.messagesByRoom,
          [msg.roomId]: [...existing, msg]
        },
        wsStatus: {
          ...state.wsStatus,
          messagesReceived: state.wsStatus.messagesReceived + 1
        }
      };
    }

    case 'SET_WS_STATUS':
      return {
        ...state,
        wsStatus: {
          ...state.wsStatus,
          ...action.payload
        }
      };

    case 'SET_AUTH_USER':
      return {
        ...state,
        authUser: action.payload || null
      };

    case 'ADD_APPEAL_DRAFT':
      return {
        ...state,
        appealDrafts: [action.payload, ...state.appealDrafts].slice(0, 20)
      };

    case 'LOG_MCP_EVENT':
      return {
        ...state,
        mcpLogs: [action.payload, ...state.mcpLogs].slice(0, 30)
      };

    default:
      return state;
  }
}
