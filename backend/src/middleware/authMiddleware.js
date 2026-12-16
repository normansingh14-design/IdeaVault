import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { AppError } from "../utils/AppError.js";
import { findById } from "../models/userModel.js";
export async function protect(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    throw new AppError("Not logged in", 401);
  }
  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }
  const user = await findById(decoded.id);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }
  req.user = user;
  req.userId = user.id;
  next();
}
export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError("You do not have permission to do this", 403);
    }
    next();
  };
}
