import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
export type Role = 'staff' | 'student';
export interface AuthRequest extends Request { user?: { id:number; role:Role; name:string } }
export function auth(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message:'Authentication required' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || '') as any;
    next();
  } catch { return res.status(401).json({ message:'Invalid or expired token' }); }
}
export function allow(...roles: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) =>
    req.user && roles.includes(req.user.role) ? next() : res.status(403).json({message:'Access denied'});
}
