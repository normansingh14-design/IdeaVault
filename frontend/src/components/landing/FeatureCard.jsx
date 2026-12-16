export default function FeatureCard({ title, description }) {
  return (
    <article className="min-h-[120px] rounded-[18px] border border-slate-200 bg-white px-5 py-5">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="mt-1 text-base leading-6 text-slate-600">{description}</p>
    </article>
  );
}