import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  Download,
  FileText,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { AiStatusBanner } from "@/components/ai-status-banner";
import { SectionLabel } from "@/components/section-label";
import { StatusPill } from "@/components/status-pill";
import {
  deleteCase,
  progress,
  updateCase,
  useCase,
  type EvidenceItem,
  type GeneratedDoc,
} from "@/lib/case-store";
import { findCategory } from "@/lib/legal-categories";
import { aiChat, type ChatMessage } from "@/lib/ai.functions";

export const Route = createFileRoute("/cases/$id")({
  head: () => ({
    meta: [{ title: "Case File — Legal Rights Assistant" }],
  }),
  component: CaseDetail,
});

const DOC_TYPES = [
  { kind: "complaint", label: "Formal complaint letter" },
  { kind: "notice", label: "Legal notice" },
  { kind: "grievance", label: "Employment grievance" },
  { kind: "consumer", label: "Consumer complaint" },
  { kind: "police", label: "Police complaint draft" },
  { kind: "application", label: "Application / request" },
];

function CaseDetail() {
  const { id } = Route.useParams();
  const c = useCase(id);
  const navigate = useNavigate();

  if (!c) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <SectionLabel>Case not found</SectionLabel>
        <p className="mt-4 text-sm text-muted-foreground">
          This case file no longer exists on this device.
        </p>
        <Link
          to="/cases"
          className="mt-6 inline-block text-sm font-semibold text-accent hover:underline"
        >
          ← Back to My Cases
        </Link>
      </section>
    );
  }

  const cat = findCategory(c.category);
  const pct = progress(c);

  return (
    <>
      <AiStatusBanner />
      <section className="mx-auto max-w-7xl px-6 py-10">
        <Link
          to="/cases"
          className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Back to Cases
        </Link>

        <header className="mt-6 grid gap-6 rounded-xl border border-border bg-surface p-8 shadow-sm md:grid-cols-[1fr_auto]">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <StatusPill tone="accent">{c.status}</StatusPill>
              <StatusPill
                tone={
                  c.priority === "high"
                    ? "danger"
                    : c.priority === "medium"
                      ? "warn"
                      : "ok"
                }
              >
                {c.priority} priority
              </StatusPill>
              <StatusPill
                tone={
                  c.risk === "high"
                    ? "danger"
                    : c.risk === "medium"
                      ? "warn"
                      : "ok"
                }
              >
                {c.risk} risk
              </StatusPill>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {c.reference}
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">{c.title}</h1>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              Category: {cat.label}
              {c.jurisdiction ? ` · ${c.jurisdiction}` : ""}
            </p>
            {c.summary && (
              <p className="mt-4 max-w-[70ch] text-sm text-muted-foreground">
                {c.summary}
              </p>
            )}
          </div>
          <div className="flex flex-col items-end justify-between gap-4">
            <div className="text-right">
              <SectionLabel>Overall Progress</SectionLabel>
              <div className="mt-1 flex items-center gap-3">
                <span className="text-3xl font-bold">{pct}%</span>
                <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full bg-accent"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                if (confirm("Delete this case file? This cannot be undone.")) {
                  deleteCase(c.id);
                  navigate({ to: "/cases" });
                }
              }}
              className="flex items-center gap-1 text-xs text-red-600 hover:underline"
            >
              <Trash2 className="size-3" /> Delete case
            </button>
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {c.rightsSummary && (
              <Panel title="Rights & Reasoning">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {c.rightsSummary}
                </p>
                <p className="mt-4 text-[11px] italic text-muted-foreground">
                  Legal information — not professional legal advice.
                </p>
              </Panel>
            )}

            <ActionPlanPanel caseId={c.id} steps={c.actionPlan} />
            <EvidencePanel
              caseId={c.id}
              items={c.evidence}
            />
            <DocumentsPanel caseId={c.id} caseFile={c} docs={c.documents} />
          </div>

          <div className="space-y-6">
            <Panel title="Timeline">
              <TimelineView caseFile={c} />
            </Panel>
            <Panel title="Upcoming Deadlines">
              {c.deadlines.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No deadlines tracked yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {c.deadlines.map((d) => {
                    const days = Math.ceil(
                      (d.dueAt - Date.now()) / (1000 * 60 * 60 * 24),
                    );
                    return (
                      <li
                        key={d.id}
                        className="rounded-md border border-amber-200/50 bg-amber-50/50 p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium text-amber-900">
                            {d.label}
                          </p>
                          <span className="font-mono text-[10px] font-bold text-amber-700">
                            {days > 0 ? `${days}d LEFT` : "OVERDUE"}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
            <Panel title="Intake Answers">
              <ul className="space-y-3">
                {Object.entries(c.intakeAnswers).map(([k, v]) => (
                  <li key={k}>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      {k}
                    </p>
                    <p className="mt-0.5 text-xs">{v}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      </section>
    </>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-surface p-6">
      <SectionLabel>{title}</SectionLabel>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ActionPlanPanel({
  caseId,
  steps,
}: {
  caseId: string;
  steps: import("@/lib/case-store").ActionStep[];
}) {
  const [newStep, setNewStep] = useState("");

  function toggle(id: string) {
    updateCase(caseId, {
      actionPlan: steps.map((s) =>
        s.id === id ? { ...s, done: !s.done } : s,
      ),
    });
  }
  function add() {
    if (!newStep.trim()) return;
    updateCase(caseId, {
      actionPlan: [
        ...steps,
        {
          id: crypto.randomUUID(),
          title: newStep.trim(),
          done: false,
        },
      ],
    });
    setNewStep("");
  }
  function remove(id: string) {
    updateCase(caseId, { actionPlan: steps.filter((s) => s.id !== id) });
  }

  return (
    <Panel title="Recommended Action Plan">
      {steps.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          No steps yet. Add one below.
        </p>
      ) : (
        <ol className="space-y-3">
          {steps.map((s, i) => (
            <li
              key={s.id}
              className={`group flex items-start gap-4 rounded-md border p-4 transition-colors ${s.done ? "border-emerald-200 bg-emerald-50/40" : "border-border bg-slate-50/40"}`}
            >
              <button
                onClick={() => toggle(s.id)}
                className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded border-2 ${s.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-border bg-surface"}`}
                aria-label={s.done ? "Mark incomplete" : "Mark complete"}
              >
                {s.done ? "✓" : null}
              </button>
              <div className="flex-1">
                <div className="mb-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Step {String(i + 1).padStart(2, "0")}
                </div>
                <p
                  className={`text-sm font-semibold ${s.done ? "line-through opacity-60" : ""}`}
                >
                  {s.title}
                </p>
                {s.detail && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {s.detail}
                  </p>
                )}
              </div>
              <button
                onClick={() => remove(s.id)}
                className="opacity-0 group-hover:opacity-100"
                aria-label="Delete step"
              >
                <Trash2 className="size-3.5 text-muted-foreground hover:text-red-600" />
              </button>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-4 flex gap-2">
        <input
          value={newStep}
          onChange={(e) => setNewStep(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Add a step to your action plan…"
          className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <button
          onClick={add}
          className="flex items-center gap-1 rounded-md bg-foreground px-3 py-2 text-xs font-semibold text-surface"
        >
          <Plus className="size-3.5" /> Add
        </button>
      </div>
    </Panel>
  );
}

function EvidencePanel({
  caseId,
  items,
}: {
  caseId: string;
  items: EvidenceItem[];
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("document");

  function upload(file: File) {
    const item: EvidenceItem = {
      id: crypto.randomUUID(),
      name: file.name,
      category: file.type.startsWith("image") ? "image" : "document",
      status: "verified",
      addedAt: Date.now(),
      note: `${(file.size / 1024).toFixed(1)} KB`,
    };
    updateCase(caseId, { evidence: [...items, item] });
  }

  function addManual() {
    if (!name.trim()) return;
    updateCase(caseId, {
      evidence: [
        ...items,
        {
          id: crypto.randomUUID(),
          name: name.trim(),
          category,
          status: "pending",
          addedAt: Date.now(),
        },
      ],
    });
    setName("");
  }

  function mark(id: string, status: EvidenceItem["status"]) {
    updateCase(caseId, {
      evidence: items.map((e) => (e.id === id ? { ...e, status } : e)),
    });
  }

  function remove(id: string) {
    updateCase(caseId, { evidence: items.filter((e) => e.id !== id) });
  }

  return (
    <Panel title="Evidence Locker">
      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No evidence tracked yet.
          </p>
        ) : (
          items.map((e) => (
            <div
              key={e.id}
              className="group flex items-center justify-between rounded-md border border-border bg-background p-3 text-sm"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`grid size-4 place-items-center rounded-sm border-2 ${
                    e.status === "verified"
                      ? "border-accent bg-accent"
                      : "border-border"
                  }`}
                >
                  {e.status === "verified" && (
                    <div className="size-1.5 rounded-full bg-white" />
                  )}
                </div>
                <div>
                  <p className="font-medium">{e.name}</p>
                  <p className="font-mono text-[10px] uppercase text-muted-foreground">
                    {e.category}
                    {e.note ? ` · ${e.note}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={e.status}
                  onChange={(ev) =>
                    mark(e.id, ev.target.value as EvidenceItem["status"])
                  }
                  className="rounded border border-border bg-surface px-2 py-1 font-mono text-[10px] uppercase"
                >
                  <option value="missing">missing</option>
                  <option value="pending">pending</option>
                  <option value="verified">verified</option>
                </select>
                <button
                  onClick={() => remove(e.id)}
                  className="opacity-0 group-hover:opacity-100"
                  aria-label="Remove evidence"
                >
                  <Trash2 className="size-3.5 text-muted-foreground hover:text-red-600" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border bg-slate-50/60 px-3 py-3 text-xs font-semibold hover:border-accent">
          <Upload className="size-3.5" /> Upload file
          <input
            type="file"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) upload(file);
              e.target.value = "";
            }}
          />
        </label>
        <div className="flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addManual()}
            placeholder="Add a requested item…"
            className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-xs outline-none focus:border-accent"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-md border border-border bg-surface px-2 text-xs"
          >
            <option value="document">Document</option>
            <option value="image">Image</option>
            <option value="witness">Witness</option>
            <option value="record">Record</option>
          </select>
        </div>
      </div>
    </Panel>
  );
}

function DocumentsPanel({
  caseId,
  caseFile,
  docs,
}: {
  caseId: string;
  caseFile: import("@/lib/case-store").CaseFile;
  docs: GeneratedDoc[];
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openDoc, setOpenDoc] = useState<GeneratedDoc | null>(null);

  async function generate(kind: string, label: string) {
    setBusy(kind);
    setError(null);
    const messages: ChatMessage[] = [
      {
        role: "system",
        content:
          "You are a legal document drafter. Produce clear, well-formatted plain-text documents suitable for editing before submission. Use placeholders in square brackets for anything unknown.",
      },
      {
        role: "user",
        content: `Draft a "${label}" for the following case.\n\nCategory: ${caseFile.category}\nJurisdiction: ${caseFile.jurisdiction}\nSummary: ${caseFile.summary}\n\nIntake:\n${Object.entries(
          caseFile.intakeAnswers,
        )
          .map(([k, v]) => `- ${k}: ${v}`)
          .join("\n")}\n\nReturn only the letter text.`,
      },
    ];
    const result = await aiChat({ data: { messages, temperature: 0.4 } });
    setBusy(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const doc: GeneratedDoc = {
      id: crypto.randomUUID(),
      kind,
      title: `${label} — ${caseFile.reference}`,
      body: result.content,
      createdAt: Date.now(),
    };
    updateCase(caseId, { documents: [doc, ...docs] });
    setOpenDoc(doc);
  }

  function saveEdits(next: GeneratedDoc) {
    updateCase(caseId, {
      documents: docs.map((d) => (d.id === next.id ? next : d)),
    });
  }

  function download(doc: GeneratedDoc) {
    const blob = new Blob([doc.body], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.title.replace(/[^a-z0-9-]+/gi, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function remove(id: string) {
    updateCase(caseId, { documents: docs.filter((d) => d.id !== id) });
    if (openDoc?.id === id) setOpenDoc(null);
  }

  return (
    <Panel title="Document Generator">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {DOC_TYPES.map((t) => (
          <button
            key={t.kind}
            disabled={busy !== null}
            onClick={() => generate(t.kind, t.label)}
            className="group flex items-center gap-2 rounded-md border border-border bg-slate-50/40 p-3 text-left text-xs font-medium transition-colors hover:border-accent hover:text-accent disabled:opacity-40"
          >
            {busy === t.kind ? (
              <Loader2 className="size-3.5 shrink-0 animate-spin" />
            ) : (
              <FileText className="size-3.5 shrink-0" />
            )}
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      {error && (
        <p className="mt-3 text-xs text-red-600">
          {error}
        </p>
      )}

      {docs.length > 0 && (
        <div className="mt-6 space-y-2">
          <SectionLabel>Generated ({docs.length})</SectionLabel>
          <div className="grid gap-2">
            {docs.map((d) => (
              <div
                key={d.id}
                className="group flex items-center justify-between rounded-md border border-border bg-background p-3 text-sm"
              >
                <button
                  onClick={() => setOpenDoc(d)}
                  className="flex items-center gap-3 text-left hover:text-accent"
                >
                  <FileText className="size-4 text-accent" />
                  <div>
                    <p className="font-semibold">{d.title}</p>
                    <p className="font-mono text-[10px] uppercase text-muted-foreground">
                      {new Date(d.createdAt).toLocaleString()}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => download(d)}
                    className="text-muted-foreground hover:text-foreground"
                    aria-label="Download"
                  >
                    <Download className="size-4" />
                  </button>
                  <button
                    onClick={() => remove(d.id)}
                    className="opacity-0 group-hover:opacity-100"
                    aria-label="Delete document"
                  >
                    <Trash2 className="size-3.5 text-muted-foreground hover:text-red-600" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {openDoc && (
        <div className="mt-6 rounded-md border border-border bg-slate-50/30 p-4">
          <div className="mb-2 flex items-center justify-between">
            <SectionLabel>Editing — {openDoc.title}</SectionLabel>
            <button
              onClick={() => setOpenDoc(null)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Close
            </button>
          </div>
          <textarea
            value={openDoc.body}
            onChange={(e) => {
              const next = { ...openDoc, body: e.target.value };
              setOpenDoc(next);
              saveEdits(next);
            }}
            rows={16}
            className="w-full rounded-md border border-border bg-surface p-4 font-mono text-xs leading-relaxed outline-none focus:border-accent"
          />
          <div className="mt-2 flex justify-end">
            <button
              onClick={() => download(openDoc)}
              className="flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-xs font-semibold text-accent-foreground"
            >
              <Download className="size-3.5" /> Download .txt
            </button>
          </div>
        </div>
      )}
    </Panel>
  );
}

function TimelineView({
  caseFile,
}: {
  caseFile: import("@/lib/case-store").CaseFile;
}) {
  const entries = [
    {
      at: caseFile.createdAt,
      title: "Case opened",
      body: "Intake interview completed.",
    },
    ...caseFile.actionPlan
      .filter((s) => s.done)
      .map((s) => ({
        at: caseFile.updatedAt,
        title: `Completed: ${s.title}`,
        body: s.detail ?? "",
      })),
    ...caseFile.documents.map((d) => ({
      at: d.createdAt,
      title: `Drafted: ${d.title}`,
      body: "",
    })),
  ].sort((a, b) => b.at - a.at);

  return (
    <div className="relative space-y-6 pl-6">
      <div className="absolute bottom-2 left-[7px] top-2 w-px bg-border" />
      {entries.map((e, i) => (
        <div key={i} className="relative">
          <div className="absolute -left-[23px] top-1.5 size-2.5 rounded-full border-2 border-accent bg-surface shadow-[0_0_0_4px_white]" />
          <div className="font-mono text-[10px] uppercase text-muted-foreground">
            {new Date(e.at).toLocaleDateString()}
          </div>
          <div className="text-sm font-semibold">{e.title}</div>
          {e.body && (
            <p className="text-xs text-muted-foreground">{e.body}</p>
          )}
        </div>
      ))}
    </div>
  );
}