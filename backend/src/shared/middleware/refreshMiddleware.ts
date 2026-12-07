import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface RefreshTokenPayload {
  sub: string;
  jti?: string; // token ID if you store/rotate tokens in DB
  type: "session";
}

export function requireRefreshToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
    const token = req.cookies?.session;

    if (!token || typeof token !== "string") {
        
        return res.status(401).json({
            success: false,
            message: "Authentication failed",
        });
    }

  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET!
    ) as RefreshTokenPayload;

    if (payload.type !== "session") {
        return res.status(401).json({
          success: false,
          message: "Authentication failed",
        });
    }

    // Attach to res.locals so controller.refresh can use it directly
    res.locals.refreshToken = token;
    res.locals.refreshPayload = payload;
    next();
  } catch (err: any) {
    return res.status(401).json({
      success: false,
      message: "Authentication failed",
    });
  }
}
