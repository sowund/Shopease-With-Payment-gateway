import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

export const getJwtSecret = () =>
  process.env.JWT_SECRET?.trim() || "shopease_dev_jwt_secret_change_in_prod";

export const signAuthToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, getJwtSecret(), {
    expiresIn: "7d",
  });

const extractBearerToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
};

/**
 * Require a valid Bearer JWT and attach the authenticated user to req.user.
 */
export const requireAuth = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account no longer exists.",
      });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session. Please log in again.",
    });
  }
};

/**
 * Attach req.user when a valid Bearer JWT is present; otherwise continue as guest.
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    if (!token) return next();

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).select("-password");
    if (user) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens during guest checkout
  }
  next();
};

/**
 * Restrict route access to admin users only.
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin privileges required to access this resource.",
    });
  }
  next();
};
