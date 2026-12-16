const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister(body) {
  const { name, email, password } = body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }
  if (name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  return null;
}
export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  return null;
}

export function validatePasswordResetRequest(body) {
  const { email } = body ?? {};
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return "Enter a valid email address";
  }
  return null;
}

export function validatePasswordReset(body) {
  const { email, otp, password } = body ?? {};
  if (
    typeof email !== "string" ||
    !EMAIL_REGEX.test(email.trim()) ||
    typeof otp !== "string" ||
    !/^\d{6}$/.test(otp) ||
    typeof password !== "string"
  ) {
    return "Enter a valid email address, six-digit code and new password";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  return null;
}

export function validateStudent(body) {
  const { name, course } = body ?? {};
  if (typeof name !== "string" || typeof course !== "string") {
    return "Name and course must be text";
  }
  if (name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }
  if (course.trim().length < 2) {
    return "Course must be at least 2 characters";
  }
  return null;
}
