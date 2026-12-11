import { useState } from 'react';
import { LogIn, LogOut, ShieldCheck, ShieldAlert } from 'lucide-react';
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx';
import {
  firebaseConfigured,
  signInWithGoogle,
  signOutFirebase
} from '../lib/firebase.js';

export function AuthBar() {
  const { authUser } = useAppState();
  const dispatch = useAppDispatch();
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  async function handleLogin() {
    setAuthError('');
    setBusy(true);
    try {
      const user = await signInWithGoogle();
      dispatch({ type: 'SET_AUTH_USER', payload: user });
    } catch (err) {
      setAuthError(err?.message || 'Google Sign-In failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setAuthError('');
    setBusy(true);
    try {
      await signOutFirebase();
      dispatch({ type: 'SET_AUTH_USER', payload: null });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {authUser ? (
        <>
          <span
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--status-nominal-bg)',
              color: 'var(--status-nominal-fg)',
              borderColor: 'var(--status-nominal-border)'
            }}
          >
            <ShieldCheck size={16} aria-hidden="true" />
            <span>{authUser.displayName}</span>
          </span>
          <button
            type="button"
            onClick={handleLogout}
            disabled={busy}
            className="touch-target inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)'
            }}
          >
            <LogOut size={16} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={handleLogin}
          disabled={busy}
          className="touch-target inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-primary-ink)'
          }}
        >
          <LogIn size={16} aria-hidden="true" />
          <span>{firebaseConfigured ? 'Google Sign-In (v10+)' : 'Google Sign-In (Setup .env)'}</span>
        </button>
      )}
      {authError && (
        <span
          role="alert"
          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium badge-desync"
        >
          <ShieldAlert size={14} aria-hidden="true" />
          {authError}
        </span>
      )}
    </div>
  );
}
