import { getFirebaseAdmin } from '../config/firebaseAdmin.js';

/**
 * Express 5 Bearer Token Guard (Homework 3 Code Contract — Slide 32)
 * Rejects missing or cryptographically invalid Firebase ID tokens with HTTP 401
 * before any payload can reach MongoDB persistence.
 */
export async function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing token' });
  }

  const token = authHeader.split('Bearer ')[1]?.trim();
  if (!token) {
    return res.status(401).json({ error: 'Missing token' });
  }

  try {
    const admin = getFirebaseAdmin();
    if (!admin) {
      return res.status(401).json({
        error: 'Unauthorized: Firebase Admin SDK credentials are not configured on server'
      });
    }
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

/**
 * Optional Firebase verification for public endpoints that enrich voterHash
 * with req.user.uid when a valid Bearer token is present.
 */
export async function optionalFirebaseToken(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.split('Bearer ')[1]?.trim();
  if (!token) return next();

  try {
    const admin = getFirebaseAdmin();
    if (admin) {
      req.user = await admin.auth().verifyIdToken(token);
    }
  } catch {
    // Public endpoint continues anonymously when token cannot be verified
  }
  return next();
}
