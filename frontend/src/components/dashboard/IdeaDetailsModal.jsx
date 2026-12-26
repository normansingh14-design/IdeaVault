import Button from "../ui/Button";

export default function IdeaDetailsModal({ idea, onClose, onEdit, onDelete }) {
  if (!idea) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="idea-details-title"
        aria-modal="true"
        className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
        role="dialog"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
              {idea.category}
            </span>
            <h2 id="idea-details-title" className="mt-4 text-2xl font-bold text-slate-900">
              {idea.title}
            </h2>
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
        <p className="leading-7 text-slate-600">{idea.description}</p>

        <h3 className="mt-6 text-sm font-semibold text-slate-900">Skills</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {idea.skills.map((skill) => (
            <span
              className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
              key={skill}
            >
              {skill}
            </span>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm">
          <p className="text-slate-600">
            Team <span className="mt-1 block font-semibold text-slate-900">{idea.member_count}/{idea.max_members} members</span>
          </p>
          <p className="text-slate-600">
            Commitment <span className="mt-1 block font-semibold text-slate-900">{idea.commitment}</span>
          </p>
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          {onEdit && <Button onClick={onEdit} variant="outline">Edit</Button>}
          {onDelete && <Button onClick={onDelete} variant="danger">Delete</Button>}
          <Button onClick={onClose}>Close details</Button>
        </div>
      </section>
    </div>
  );
}
