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

export function validateIdea(body) {
  const { title, description, category, skills, maxMembers, commitment } =
    body ?? {};
  if (
    typeof title !== "string" ||
    typeof description !== "string" ||
    typeof category !== "string"
  ) {
    return "Title, description and category are required";
  }
  if (title.trim().length < 3 || title.trim().length > 120) {
    return "Title must be between 3 and 120 characters";
  }
  if (description.trim().length < 10 || description.trim().length > 2000) {
    return "Description must be between 10 and 2000 characters";
  }
  if (!category.trim() || category.trim().length > 60) {
    return "Category must be between 1 and 60 characters";
  }
  if (
    !Array.isArray(skills) ||
    skills.length > 10 ||
    skills.some(
      (skill) =>
        typeof skill !== "string" ||
        !skill.trim() ||
        skill.trim().length > 40,
    )
  ) {
    return "Provide up to 10 valid skills";
  }
  if (
    typeof maxMembers !== "number" ||
    !Number.isInteger(maxMembers) ||
    maxMembers < 1 ||
    maxMembers > 50
  ) {
    return "Team size must be between 1 and 50";
  }
  if (!["Low", "Medium", "High"].includes(commitment)) {
    return "Choose a valid commitment level";
  }
  return null;
}
