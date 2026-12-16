import assert from "node:assert/strict";
import test from "node:test";
import {
  validatePasswordReset,
  validatePasswordResetRequest,
} from "./validator.js";

test("password reset request accepts a valid email address", () => {
  assert.equal(
    validatePasswordResetRequest({ email: "student@example.com" }),
    null,
  );
});

test("password reset request rejects malformed email addresses", () => {
  assert.equal(
    validatePasswordResetRequest({ email: "not-an-email" }),
    "Enter a valid email address",
  );
});

test("password reset rejects invalid codes and short passwords", () => {
  assert.match(
    validatePasswordReset({
      email: "student@example.com",
      otp: "123",
      password: "short",
    }),
    /six-digit code/,
  );
  assert.equal(
    validatePasswordReset({
      email: "student@example.com",
      otp: "123456",
      password: "short",
    }),
    "Password must be at least 8 characters",
  );
});

test("password reset accepts a valid email, code and password", () => {
  assert.equal(
    validatePasswordReset({
      email: "student@example.com",
      otp: "123456",
      password: "securepass",
    }),
    null,
  );
});
