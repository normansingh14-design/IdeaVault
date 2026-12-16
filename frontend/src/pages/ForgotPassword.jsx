import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/ui/Alert";
import AuthCard from "../components/auth/AuthCard";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import { requestPasswordReset, resetPassword } from "../api/auth";
import {
  validatePasswordResetEmail,
  validatePasswordResetForm,
} from "../utils/validators";

export default function ForgotPassword() {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    if (resendSeconds === 0) return undefined;
    const timer = setTimeout(
      () => setResendSeconds((seconds) => Math.max(seconds - 1, 0)),
      1000,
    );
    return () => clearTimeout(timer);
  }, [resendSeconds]);

  async function sendCode(event) {
    event.preventDefault();
    setServerError("");
    setMessage("");
    const nextErrors = validatePasswordResetEmail({ email });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await requestPasswordReset(email.trim());
      setStep("verify");
      setOtp("");
      setResendSeconds(60);
      setMessage(
        `If an account exists for ${email.trim()}, a 6-digit code will arrive by email. Check your spam folder too.`,
      );
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReset(event) {
    event.preventDefault();
    setServerError("");
    setMessage("");
    const nextErrors = validatePasswordResetForm({
      otp,
      password,
      confirmPassword,
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await resetPassword({
        email: email.trim(),
        otp,
        password,
      });
      setComplete(true);
      setMessage("Your password has been updated. You can now sign in.");
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title={complete ? "Password updated" : "Reset your password"}
      subtitle={
        complete
          ? "Your account is ready to use with your new password."
          : step === "email"
            ? "Enter the email address linked to your IdeaVault account."
            : `Verify your email to continue: ${email.trim()}`
      }
      footer={
        <Link to="/login" className="font-semibold text-brand-700">
          Back to sign in
        </Link>
      }
    >
      <div className="flex flex-col gap-4">
        {message && <Alert type="success">{message}</Alert>}
        <Alert>{serverError}</Alert>

        {complete ? (
          <Button as={Link} to="/login" state={{ passwordReset: true }}>
            Continue to sign in
          </Button>
        ) : step === "email" ? (
          <form onSubmit={sendCode} noValidate className="flex flex-col gap-4">
            <Input
              id="email"
              name="email"
              type="email"
              label="Email address"
              placeholder="you@example.com"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={errors.email}
            />
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Sending code..." : "Send verification code"}
            </Button>
          </form>
        ) : (
          <form
            onSubmit={handleReset}
            noValidate
            className="flex flex-col gap-4"
          >
            <Input
              id="otp"
              name="otp"
              label="6-digit verification code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              value={otp}
              onChange={(event) =>
                setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              error={errors.otp}
            />
            <PasswordInput
              id="password"
              name="password"
              label="New password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={errors.password}
            />
            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              label="Confirm new password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              error={errors.confirmPassword}
            />
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Updating password..." : "Update password"}
            </Button>
            <div className="flex items-center justify-between gap-3 text-sm">
              <button
                type="button"
                className="font-semibold text-brand-700 hover:text-brand-900"
                onClick={() => {
                  setStep("email");
                  setErrors({});
                  setMessage("");
                  setServerError("");
                }}
              >
                Use a different email
              </button>
              <button
                type="button"
                className="font-semibold text-brand-700 disabled:cursor-not-allowed disabled:text-slate-400"
                onClick={sendCode}
                disabled={submitting || resendSeconds > 0}
              >
                {resendSeconds > 0
                  ? `Resend in ${resendSeconds}s`
                  : "Resend code"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AuthCard>
  );
}
