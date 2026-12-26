import { useState } from "react";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
const fieldClass =
  "mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

export default function IdeaFormModal({ idea: initial, onClose, onSubmit, saving }) {
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    category: initial?.category ?? "",
    skills: initial?.skills.join(", ") ?? "",
    maxMembers: String(initial?.max_members ?? 5),
    commitment: initial?.commitment ?? "Medium",
  });
  const [error, setError] = useState("");

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    const idea = {
      ...form,
      maxMembers: Number(form.maxMembers),
      skills: form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    };

    try {
      await onSubmit(idea);
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="create-idea-title"
        aria-modal="true"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
        role="dialog"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-brand-600">IDEA VAULT</p>
            <h2 id="create-idea-title" className="mt-1 text-2xl font-bold text-slate-900">
              {initial ? "Edit idea" : "Post your idea"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Share what you want to build and find collaborators.
            </p>
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-lg px-3 py-2 text-xl leading-none text-slate-500 hover:bg-slate-100"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        <Alert>{error}</Alert>
        <form className="mt-4 space-y-4" onSubmit={submit}>
          <label className="block text-sm font-medium text-slate-700">
            Project name
            <input
              className={fieldClass}
              maxLength={120}
              minLength={3}
              name="title"
              onChange={update}
              placeholder="e.g. Smart Campus Portal"
              required
              value={form.title}
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Description
            <textarea
              className={fieldClass}
              maxLength={2000}
              minLength={10}
              name="description"
              onChange={update}
              placeholder="What problem will your idea solve?"
              required
              rows={4}
              value={form.description}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Category
              <input
                className={fieldClass}
                maxLength={60}
                name="category"
                onChange={update}
                placeholder="Web Development"
                required
                value={form.category}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Skills (comma separated)
              <input
                className={fieldClass}
                name="skills"
                onChange={update}
                placeholder="React, UI Design"
                value={form.skills}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Team size
              <select
                className={fieldClass}
                name="maxMembers"
                onChange={update}
                value={form.maxMembers}
              >
                {[...new Set([2, 3, 4, 5, 6, 8, 10, 15, 20, 50, Number(form.maxMembers)])].sort((a, b) => a - b).map((size) => (
                  <option key={size} value={size}>
                    Up to {size} members
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Commitment
              <select
                className={fieldClass}
                name="commitment"
                onChange={update}
                value={form.commitment}
              >
                {["Low", "Medium", "High"].map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button onClick={onClose} type="button" variant="outline">
              Cancel
            </Button>
            <Button disabled={saving} type="submit">
              {saving ? "Saving..." : initial ? "Save changes" : "Post idea"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
