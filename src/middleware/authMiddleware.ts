import { Request, Response, NextFunction } from "express";
import { TokenUser, verifyToken } from "../utils/jwt";

export interface AuthedRequest extends Request {
  user: TokenUser;
}

export const authenticateJWT = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  const token = header && header.startsWith("Bearer ") ? header.slice(7) : undefined;
  if (!token) return res.sendStatus(401);
  try {
    (req as AuthedRequest).user = verifyToken(token).user_details;
    next();
  } catch {
    res.sendStatus(403);
  }
};

export const currentUserId = (req: Request): string => (req as AuthedRequest).user.user_id;
