import Container from "../layout/Container";

const steps = [
  ["Write it down", "Give your idea a name, explain the problem and list the skills you need."],
  ["Look around", "Search other students’ ideas and open the ones that interest you."],
  ["Keep shaping it", "Plans change. Edit your idea as it grows, or remove it."],
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-24 py-20">
      <Container className="max-w-[1260px]">
        <h2 id="how" className="scroll-mt-24 text-3xl font-bold text-slate-900">
          How it works
        </h2>
        <ol className="mt-8 border-t border-slate-300">
          {steps.map(([title, text], index) => (
            <li className="grid gap-2 border-b border-slate-300 py-6 sm:grid-cols-[80px_240px_1fr] sm:items-baseline" key={title}>
              <span className="text-2xl font-bold text-brand-600">{index + 1}.</span>
              <h3 className="text-xl font-semibold text-slate-900">{title}</h3>
              <p className="leading-7 text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}