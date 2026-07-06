import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { FilePlus2 } from "lucide-react";
import { AiStatusBanner } from "@/components/ai-status-banner";
import { SectionLabel } from "@/components/section-label";
import { StatusPill } from "@/components/status-pill";
import { useCases, progress } from "@/lib/case-store";
import { findCategory } from "@/lib/legal-categories";

export const Route = createFileRoute("/cases/")({
  head: () => ({
    meta: [
      { title: "My Cases — Legal Rights Assistant" },
      {
        name: "description",
        content: "Browse and manage every case file you've opened.",
      },
    ],
  }),
  component: MyCases,
});

function MyCases() {
  const cases = useCases();
  const navigate = useNavigate();
  return (
    <>
      <AiStatusBanner />
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <SectionLabel>Case Registry</SectionLabel>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">My Cases</h1>
          </div>
          <Link
            to="/start-case"
            className="flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground shadow-sm"
          >
            <FilePlus2 className="size-4" /> Start Case
          </Link>
        </div>
        {cases.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-surface p-16 text-center">
            <SectionLabel>No cases yet</SectionLabel>
            <p className="mx-auto mt-3 max-w-[42ch] text-sm text-muted-foreground">
              Open your first case file to see the dashboard, action plan, and
              generated documents in one place.
            </p>
            <Link
              to="/start-case"
              className="mt-6 inline-block rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-surface"
            >
              Start a Case
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-surface">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-slate-50/60 text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="px-6 py-3">Reference</th>
                  <th className="px-6 py-3">Title</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Priority</th>
                  <th className="px-6 py-3">Progress</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => {
                  const cat = findCategory(c.category);
                  const pct = progress(c);
                  return (
                    <tr
                      key={c.id}
                      onClick={() =>
                        navigate({ to: "/cases/$id", params: { id: c.id } })
                      }
                      className="cursor-pointer border-b border-border last:border-0 hover:bg-slate-50/40"
                    >
                      <td className="px-6 py-4 font-mono text-xs">
                        {c.reference}
                      </td>
                      <td className="px-6 py-4">
                        <Link
                          to="/cases/$id"
                          params={{ id: c.id }}
                          className="font-semibold hover:text-accent"
                        >
                          {c.title}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {cat.label}
                      </td>
                      <td className="px-6 py-4">
                        <StatusPill
                          tone={c.status === "active" ? "accent" : "neutral"}
                        >
                          {c.status}
                        </StatusPill>
                      </td>
                      <td className="px-6 py-4">
                        <StatusPill
                          tone={
                            c.priority === "high"
                              ? "danger"
                              : c.priority === "medium"
                                ? "warn"
                                : "ok"
                          }
                        >
                          {c.priority}
                        </StatusPill>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full bg-accent"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs">{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}