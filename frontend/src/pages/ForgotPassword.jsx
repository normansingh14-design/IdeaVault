import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { validateForgotPassword } from "../utils/validators";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validateForgotPassword({ email });
    setErrors(nextErrors);
    setSubmitted(Object.keys(nextErrors).length === 0);
  }

  function handleChange(e) {
    setEmail(e.target.value);
    setSubmitted(false);
  }

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your email and we'll help you reset your password"
      footer={
        <>
          Remembered your password?{" "}
          <Link to="/login" className="font-semibold text-brand-700">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {submitted && (
          <Alert type="success">
            If an account exists for {email.trim()}, you will receive password
            reset instructions.
          </Alert>
        )}
        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={handleChange}
          error={errors.email}
        />
        <Button type="submit" className="w-full">
          Send reset instructions
        </Button>
      </form>
    </AuthCard>
  );
}
