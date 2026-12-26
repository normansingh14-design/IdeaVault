import assert from "node:assert/strict";
import test from "node:test";
import {
  validateIdea,
  validatePasswordReset,
  validatePasswordResetRequest,
} from "./validator.js";

test("idea validation accepts a complete dashboard idea", () => {
  assert.equal(
    validateIdea({
      title: "Campus Garden",
      description: "A shared garden for students to grow fresh produce.",
      category: "Community",
      skills: ["Gardening", "Planning"],
      maxMembers: 5,
      commitment: "Medium",
    }),
    null,
  );
});

test("idea validation rejects invalid title, skills and team size", () => {
  assert.match(
    validateIdea({
      title: "No",
      description: "A shared garden for students.",
      category: "Community",
      skills: [],
      maxMembers: 5,
      commitment: "Medium",
    }),
    /Title must be/,
  );
  assert.match(
    validateIdea({
      title: "Campus Garden",
      description: "A shared garden for students.",
      category: "Community",
      skills: [" "],
      maxMembers: 5,
      commitment: "Medium",
    }),
    /valid skills/,
  );
  assert.match(
    validateIdea({
      title: "Campus Garden",
      description: "A shared garden for students.",
      category: "Community",
      skills: [],
      maxMembers: 0,
      commitment: "Medium",
    }),
    /Team size/,
  );
  assert.match(
    validateIdea({
      title: "Campus Garden",
      description: "A shared garden for students.",
      category: "Community",
      skills: [],
      maxMembers: true,
      commitment: "Medium",
    }),
    /Team size/,
  );
});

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
