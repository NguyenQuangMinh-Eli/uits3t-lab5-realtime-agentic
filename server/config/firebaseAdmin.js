import admin from 'firebase-admin';

let initialized = false;

function hasServiceAccountEnv() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) return false;
  if (projectId.startsWith('your_') || privateKey.includes('REPLACE_WITH_YOUR_PRIVATE_KEY')) {
    return false;
  }
  return true;
}

export function initFirebaseAdmin() {
  if (initialized || admin.apps.length > 0) {
    initialized = true;
    return admin;
  }

  if (hasServiceAccountEnv()) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
      })
    });
    initialized = true;
    return admin;
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault()
    });
    initialized = true;
    return admin;
  }

  return null;
}

export function getFirebaseAdmin() {
  return initFirebaseAdmin();
}
