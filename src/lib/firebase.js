/**
 * Firebase v10+/v11+ Modular SDK Initialization (Slide 26 Contract)
 * Strictly tree-shakable functional imports — ZERO legacy Firebase v8 namespaces.
 */
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

function isConfigured() {
  const { apiKey, authDomain, projectId, appId } = firebaseConfig;
  if (!apiKey || !authDomain || !projectId || !appId) return false;
  if (apiKey.startsWith('your_') || projectId.startsWith('your_')) return false;
  return true;
}

export const firebaseConfigured = isConfigured();

let app = null;
let auth = null;
let googleProvider = null;

if (firebaseConfigured) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
}

export { app, auth, googleProvider };

export async function signInWithGoogle() {
  if (!auth || !googleProvider) {
    throw new Error(
      'Firebase client keys are not configured in .env (VITE_FIREBASE_*). Copy .env.example to .env and add your Firebase Web App credentials.'
    );
  }
  const result = await signInWithPopup(auth, googleProvider);
  const idToken = await result.user.getIdToken();
  return {
    uid: result.user.uid,
    displayName: result.user.displayName || result.user.email || 'Verified Reviewer',
    email: result.user.email || '',
    photoURL: result.user.photoURL || '',
    idToken
  };
}

export async function signOutFirebase() {
  if (!auth) return;
  await signOut(auth);
}

export async function getFreshIdToken() {
  if (!auth?.currentUser) return null;
  return auth.currentUser.getIdToken();
}

export function subscribeToAuthState(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback(null);
      return;
    }
    const idToken = await user.getIdToken();
    callback({
      uid: user.uid,
      displayName: user.displayName || user.email || 'Verified Reviewer',
      email: user.email || '',
      photoURL: user.photoURL || '',
      idToken
    });
  });
}
