import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, FileText } from "lucide-react";
import { SectionLabel } from "@/components/section-label";
import { useCases } from "@/lib/case-store";

export const Route = createFileRoute("/documents")({
  head: () => ({
    meta: [
      { title: "Documents — Legal Rights Assistant" },
      {
        name: "description",
        content: "Every draft complaint, notice, and letter generated for your cases.",
      },
    ],
  }),
  component: DocumentsPage,
});

function DocumentsPage() {
  const cases = useCases();
  const all = cases.flatMap((c) =>
    c.documents.map((d) => ({ ...d, caseId: c.id, caseRef: c.reference, caseTitle: c.title })),
  );

  function download(body: string, title: string) {
    const blob = new Blob([body], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9-]+/gi, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <SectionLabel>Document Registry</SectionLabel>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Documents</h1>
      <p className="mt-2 max-w-[60ch] text-sm text-muted-foreground">
        Every letter, notice, and complaint the assistant has drafted across your
        cases. Open a case file to edit or regenerate.
      </p>

      {all.length === 0 ? (
        <div className="mt-10 rounded-lg border border-dashed border-border bg-surface p-16 text-center">
          <p className="text-sm text-muted-foreground">
            No documents drafted yet. Open a case file to generate one.
          </p>
          <Link
            to="/cases"
            className="mt-4 inline-block text-sm font-semibold text-accent hover:underline"
          >
            Go to My Cases →
          </Link>
        </div>
      ) : (
        <ul className="mt-10 grid gap-3 md:grid-cols-2">
          {all.map((d) => (
            <li
              key={d.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-border bg-surface p-4"
            >
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 size-5 text-accent" />
                <div>
                  <Link
                    to="/cases/$id"
                    params={{ id: d.caseId }}
                    className="font-semibold hover:text-accent"
                  >
                    {d.title}
                  </Link>
                  <p className="font-mono text-[10px] uppercase text-muted-foreground">
                    {d.caseRef} · {new Date(d.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => download(d.body, d.title)}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Download"
              >
                <Download className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}