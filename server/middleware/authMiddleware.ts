import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { COOKIE_NAME, JWT_SECRET } from '../config.ts';
import { findUserById } from '../db.ts';

export interface AuthenticatedUser {
  id: string;
  fullName: string;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

interface JwtPayloadShape {
  sub: string;
  email: string;
  name: string;
}

function isSameOriginOrCustomHeader(req: Request): boolean {
  if (req.headers['x-requested-with'] === 'ShopEase') {
    return true;
  }
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || '';
  if (!host) return false;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}

export function extractToken(req: Request): { token: string | null; source: 'header' | 'cookie' | null } {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return { token, source: 'header' };
  }
  const cookieToken = req.cookies?.[COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.trim()) {
    return { token: cookieToken.trim(), source: 'cookie' };
  }
  return { token: null, source: null };
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const { token, source } = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }

  // Verify Origin / custom header on cookie-authenticated state-changing requests
  const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
  if (source === 'cookie' && isMutating && !isSameOriginOrCustomHeader(req)) {
    res.status(403).json({ error: 'Cross-origin request denied.' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayloadShape;
    if (!decoded || typeof decoded.sub !== 'string') {
      res.status(401).json({ error: 'Invalid authentication token.' });
      return;
    }
    const user = await findUserById(decoded.sub);
    if (!user) {
      res.status(401).json({ error: 'Account no longer exists. Please log in again.' });
      return;
    }
    req.user = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
  }
}
