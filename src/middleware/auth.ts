import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({ error: 'Unauthorized: Missing token' });
    return;
  }

  if (authHeader.startsWith('NexxusSession ')) {
    const uidFromAuth = authHeader.slice('NexxusSession '.length).trim();
    const headerUid = String(req.headers['x-nexxus-uid'] || uidFromAuth || '').trim();
    if (!headerUid) {
      res.status(401).json({ error: 'Unauthorized: Invalid NEXXUS session' });
      return;
    }
    const rawName = String(req.headers['x-nexxus-name'] || 'Operador NEXXUS');
    let decodedName = rawName;
    try {
      decodedName = decodeURIComponent(rawName);
    } catch {
      decodedName = rawName;
    }
    const email = String(req.headers['x-nexxus-email'] || `${headerUid}@nexxus.ao`).trim();
    req.user = {
      uid: headerUid,
      email,
      name: decodedName,
    } as unknown as DecodedIdToken;
    next();
    return;
  }

  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty token' });
    return;
  }

  try {
    req.user = await adminAuth.verifyIdToken(token);
    next();
    return;
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
    return;
  }
};
