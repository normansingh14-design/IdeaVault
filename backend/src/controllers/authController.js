import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import {
  validateLogin,
  validatePasswordReset,
  validatePasswordResetRequest,
  validateRegister,
} from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import { createUser, findByEmail } from "../models/userModel.js";
import {
  completePasswordReset,
  deletePasswordResetOtp,
  issuePasswordResetOtp,
} from "../models/passwordResetModel.js";
import { createHmac, randomInt } from "node:crypto";
import { sendPasswordResetEmail } from "../utils/passwordResetEmail.js";

const RESET_REQUEST_MESSAGE =
  "If an account exists for that email, a verification code has been sent.";

function hashResetOtp(otp) {
  const secret = process.env.PASSWORD_RESET_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("PASSWORD_RESET_SECRET or JWT_SECRET must be configured");
  }
  return createHmac("sha256", secret).update(otp).digest("hex");
}

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(name, email, passwordHash);
  res.status(201).json({ message: "Registered successfully", user });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;
  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }
  const token = signToken(user.id);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar_url: user.avatar_url,
    },
  });
}

export async function requestPasswordReset(req, res) {
  const error = validatePasswordResetRequest(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  if (user) {
    const otp = randomInt(100000, 1000000).toString();
    const otpHash = hashResetOtp(otp);
    const issued = await issuePasswordResetOtp(user.id, otpHash);

    if (issued) {
      try {
        await sendPasswordResetEmail(user.email, otp);
      } catch (deliveryError) {
        try {
          await deletePasswordResetOtp(user.id, otpHash);
        } catch (cleanupError) {
          console.error(
            "Could not remove an unsent password reset code:",
            cleanupError.message,
          );
        }
        console.error(
          "Password reset email delivery failed:",
          deliveryError.message,
        );
      }
    }
  }

  // Keep the response the same for registered and unregistered addresses.
  res.status(202).json({ message: RESET_REQUEST_MESSAGE });
}

export async function resetPassword(req, res) {
  const error = validatePasswordReset(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  if (!user) {
    throw new AppError("Invalid or expired verification code", 400);
  }

  const otpHash = hashResetOtp(req.body.otp);
  const reset = await completePasswordReset(user.id, otpHash, () =>
    bcrypt.hash(req.body.password, 10),
  );
  if (!reset) {
    throw new AppError("Invalid or expired verification code", 400);
  }

  res.json({ message: "Password updated successfully" });
}

export function me(req, res) {
  res.json({ user: req.user });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}
