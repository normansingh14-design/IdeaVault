import { useState } from "react";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { validateStudent } from "../../utils/validators";
export default function StudentForm({
  initial,
  title,
  submitLabel,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    course: initial?.course ?? "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateStudent(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitting(true);
    try {
      await onSubmit({ name: form.name.trim(), course: form.course.trim() });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <Card className="mb-6">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-4 flex flex-col gap-4"
      >
        <Alert>{serverError}</Alert>
        <Input
          id="student-name"
          name="name"
          label="Name"
          placeholder="Student name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />
        <Input
          id="student-course"
          name="course"
          label="Course"
          placeholder="For example Computing"
          value={form.course}
          onChange={handleChange}
          error={errors.course}
        />
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : submitLabel}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
