import { createFileRoute } from "@tanstack/react-router";
import { SectionLabel } from "@/components/section-label";

export const Route = createFileRoute("/resources")({
  head: () => ({
    meta: [
      { title: "Resources — Legal Rights Assistant" },
      {
        name: "description",
        content:
          "Guides, checklists, and definitions to help you understand your legal position.",
      },
    ],
  }),
  component: Resources,
});

const GUIDES = [
  {
    title: "How to build a strong case file",
    body: "Start with a chronological timeline. Every document you save should map to a date, a person, and an action. Consistency wins hearings.",
  },
  {
    title: "What counts as evidence",
    body: "Written contracts, dated correspondence, receipts, photographs with metadata, and independent witness statements — in that order of weight.",
  },
  {
    title: "When to escalate",
    body: "If informal resolution fails after a reasonable notice period, escalate to a formal complaint, then to the relevant regulator or tribunal.",
  },
  {
    title: "Legal information vs. legal advice",
    body: "This platform provides structured legal information. For binding advice on your specific circumstances, consult a licensed practitioner in your jurisdiction.",
  },
  {
    title: "Deadlines you should never miss",
    body: "Employment tribunal windows, consumer complaint limitation periods, tenancy notice periods, and police complaint filing dates vary by jurisdiction.",
  },
  {
    title: "Working with legal aid",
    body: "Bring your case file, a written timeline, and three copies of any documents. Free clinics see high volume — organization respects everyone's time.",
  },
];

function Resources() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <SectionLabel>Resource Library</SectionLabel>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        Understand the process
      </h1>
      <p className="mt-2 max-w-[60ch] text-sm text-muted-foreground">
        Short, plain-language guides on how to prepare, document, and pursue a
        legal matter. Written for citizens, students, and legal aid users.
      </p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {GUIDES.map((g) => (
          <article
            key={g.title}
            className="rounded-lg border border-border bg-surface p-6"
          >
            <h2 className="text-lg font-semibold">{g.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {g.body}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
