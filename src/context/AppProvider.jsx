import { createContext, useContext, useEffect, useReducer } from 'react';
import { appReducer, initialState } from './appReducer.js';
import { subscribeToAuthState } from '../lib/firebase.js';

/**
 * React 19 Split Context Hierarchy (Exercise 0.1 & Slide 23 Contract)
 * - AppStateContext: read-only application state
 * - AppDispatchContext: stable dispatch function only (zero re-renders on data updates)
 * - AppThemeContext: isolated primitive theme string so ThemeToggle never re-renders on page shifts
 */
export const AppStateContext = createContext(null);
export const AppDispatchContext = createContext(null);
export const AppThemeContext = createContext('dark');

export function AppProvider({ children, initialOverrides = null }) {
  const [state, dispatch] = useReducer(
    appReducer,
    initialOverrides ? { ...initialState, ...initialOverrides } : initialState
  );

  // Clean DOM synchronization for dataset.theme (fixes legacy React 3 & 6 inverted toggle bug)
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  // Synchronize Firebase v10+ modular auth session
  useEffect(() => {
    const unsubscribe = subscribeToAuthState((user) => {
      dispatch({ type: 'SET_AUTH_USER', payload: user });
    });
    return () => unsubscribe();
  }, []);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        <AppThemeContext.Provider value={state.theme}>
          {children}
        </AppThemeContext.Provider>
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (ctx === null) {
    throw new Error('useAppState must be used inside <AppProvider>');
  }
  return ctx;
}

export function useAppDispatch() {
  const ctx = useContext(AppDispatchContext);
  if (ctx === null) {
    throw new Error('useAppDispatch must be used inside <AppProvider>');
  }
  return ctx;
}

export function useAppTheme() {
  return useContext(AppThemeContext);
}
