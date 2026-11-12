import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model";
import { getAdminCredentialVersion } from "../utils/adminCredentialVersion";

export interface AuthRequest extends Request {
  user?: any;
}

export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(" ")[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

      const adminCredentialsConfigured = Boolean(process.env.ADMIN_EMAIL || process.env.ADMIN_PASSWORD);
      if (adminCredentialsConfigured) {
        const currentCredentialVersion = getAdminCredentialVersion();
        if (!currentCredentialVersion || decoded.credentialVersion !== currentCredentialVersion) {
          res.status(401).json({ message: "Admin credentials changed. Please sign in again." });
          return;
        }
      }

      // Get user from the token
      req.user = await User.findById(decoded.id).select("-password");

      next();
    } catch (error) {
      res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    res.status(401).json({ message: "Not authorized, no token" });
  }
};

export const admin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Not authorized as an admin" });
  }
};
