import Container from "../components/layout/Container";

const sections = [
  {
    title: "1. Acceptance of terms",
    body:
      "By accessing or using CampusHub, you agree to these Terms and Conditions. If you do not agree, please do not use the service.",
  },
  {
    title: "2. User accounts",
    body:
      "You are responsible for providing accurate account information and keeping your login credentials secure. Notify CampusHub if you believe your account has been accessed without permission.",
  },
  {
    title: "3. Acceptable use",
    body:
      "You agree to use CampusHub only for lawful purposes and not to interfere with the service, attempt unauthorized access, or upload harmful or misleading content.",
  },
  {
    title: "4. Campus information",
    body:
      "CampusHub may provide academic and campus information. While we work to keep it accurate, you should confirm important details with your institution.",
  },
  {
    title: "5. Privacy",
    body:
      "Your use of CampusHub is also subject to our privacy practices. Do not submit sensitive personal information unless it is required for an authorized campus service.",
  },
  {
    title: "6. Changes to these terms",
    body:
      "We may update these terms from time to time. Continued use of CampusHub after changes are posted means you accept the revised terms.",
  },
];

export default function TermsAndConditions() {
  return (
    <Container className="py-12 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          Terms &amp; Conditions
        </h1>
        <p className="mt-3 text-slate-600">
          Please read these terms carefully before using CampusHub.
        </p>

        <div className="mt-10 space-y-8">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-semibold text-slate-900">
                {section.title}
              </h2>
              <p className="mt-2 leading-7 text-slate-600">{section.body}</p>
            </section>
          ))}
        </div>

        <p className="mt-10 border-t border-slate-200 pt-6 text-sm text-slate-500">
          Last updated: December 2026
        </p>
      </article>
    </Container>
  );
}
