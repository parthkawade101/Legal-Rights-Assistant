import { createFileRoute } from "@tanstack/react-router";
import { SectionLabel } from "@/components/section-label";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Legal Rights Assistant" },
      {
        name: "description",
        content:
          "How Legal Rights Assistant approaches AI, privacy, and legal information.",
      },
    ],
  }),
  component: About,
});

function About() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <SectionLabel>About</SectionLabel>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        Software for opening — and closing — a legal matter
      </h1>
      <div className="prose prose-sm mt-8 max-w-none space-y-5 text-sm leading-relaxed text-muted-foreground">
        <p>
          Legal Rights Assistant is an AI-powered case management platform
          designed for citizens, NGOs, universities, and legal aid
          organizations. It treats a legal problem the way a case worker does:
          a structured intake, an evidence file, an action plan, and drafted
          correspondence.
        </p>
        <p>
          The assistant is professional, patient, and objective. It asks
          before it answers, distinguishes legal information from professional
          legal advice, and always shows its reasoning.
        </p>
        <h2 className="text-lg font-semibold text-foreground">Privacy</h2>
        <p>
          Case files stay in your browser by default. AI requests are proxied
          server-side — your provider key never touches the frontend.
        </p>
        <h2 className="text-lg font-semibold text-foreground">
          Bring your own AI
        </h2>
        <p>
          The platform ships without any provider credentials. Configure your
          own API key on the Configure page and the assistant activates.
        </p>
        <h2 className="text-lg font-semibold text-foreground">Disclaimer</h2>
        <p>
          This platform provides structured legal information and drafting
          tools. It is not a law firm and does not provide legal advice.
          Consult a licensed practitioner for binding advice specific to your
          circumstances.
        </p>
      </div>
    </section>
  );
}
