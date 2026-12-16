import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  {
    title: "Share ideas",
    description: "Post a project, set the roles you need and let others find it.",
  },
  {
    title: "Match skills",
    description: "See a match score for every idea based on your skills and interests.",
  },
  {
    title: "Build together",
    description: "Kanban tasks, team chat and calls keep your team moving.",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-24 pb-16 pt-16 sm:pb-20 sm:pt-20">
      <Container className="max-w-[1260px]">
        <div id="how" className="grid scroll-mt-24 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
