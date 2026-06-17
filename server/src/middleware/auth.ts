// Authentication middleware

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// JWT configuration
const jwtSecret = process.env.JWT_SECRET || 'czfglxt-secret-key-2024';
const jwtExpiresIn = '24h';

// Token payload interface
interface TokenPayload {
  userId: string;
  username: string;
  role: string;
}

// Extended Express Request with user
export interface AuthenticatedRequest<P = Record<string, string | string[]>> extends Request<P> {
  user?: TokenPayload;
}

// Generate JWT Token
export function generateToken(userId: string, username: string, role: string): string {
  const payload: TokenPayload = { userId, username, role };
  return jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn });
}

// Verify JWT Token
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, jwtSecret) as TokenPayload;
    return decoded;
  } catch {
    return null;
  }
}

// Authentication middleware
export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const token = parts[1];
  const decoded = verifyToken(token);

  if (!decoded) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  req.user = decoded;
  next();
}
