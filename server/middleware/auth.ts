import { Request, Response, NextFunction } from 'express';
import { supabaseAdmin } from '../supabaseClient';

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Akses ditolak. Token tidak tersedia.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

    if (error) throw error;
    if (!user) return res.status(401).json({ message: 'Token tidak valid.' });

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token tidak valid.', error: (error as Error).message });
  }
};