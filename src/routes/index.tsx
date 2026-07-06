import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { AiStatusBanner } from "@/components/ai-status-banner";
import { SectionLabel } from "@/components/section-label";
import { StatusPill } from "@/components/status-pill";
import { CATEGORIES } from "@/lib/legal-categories";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <>
      <AiStatusBanner />
      <section className="mx-auto max-w-7xl px-6 py-12 lg:py-20">
        <div className="grid gap-16 lg:grid-cols-12">
          {/* Left: Intake */}
          <div className="animate-reveal space-y-12 lg:col-span-5">
            <div className="space-y-6">
              <SectionLabel>Legal Rights Assistant</SectionLabel>
              <h1 className="text-balance text-5xl font-extrabold leading-[0.95] tracking-tighter">
                Understand your rights.{" "}
                <span className="text-accent">Organize your case.</span>
              </h1>
              <p className="max-w-[42ch] text-lg leading-relaxed text-muted-foreground">
                An AI-powered case manager that interviews you, indexes your
                evidence, drafts your documents, and tracks the next steps —
                from first question to filed complaint.
              </p>
            </div>

            <div className="space-y-8 rounded-lg border border-border bg-surface p-8 shadow-sm">
              <div className="space-y-2">
                <SectionLabel>Intake Portal</SectionLabel>
                <h2 className="text-xl font-semibold tracking-tight">
                  What legal problem can I help you solve today?
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {CATEGORIES.slice(0, 4).map((cat) => (
                  <Link
                    key={cat.id}
                    to="/start-case"
                    search={{ category: cat.id }}
                    className="group rounded-md border border-border p-4 text-left transition-all hover:border-accent"
                  >
                    <span className="mb-1 block font-mono text-xs text-muted-foreground group-hover:text-accent">
                      {cat.code}
                    </span>
                    <span className="block text-sm font-medium">
                      {cat.label}
                    </span>
                  </Link>
                ))}
              </div>

              <Link
                to="/start-case"
                className="flex w-full items-center justify-center gap-2 rounded-md bg-accent py-4 font-bold text-accent-foreground shadow-lg shadow-accent/20 transition-all hover:-translate-y-px"
              >
                Start a Case File
                <ArrowRight className="size-4" />
              </Link>

              <div className="flex items-center gap-2 pt-2">
                <div className="size-2 rounded-full bg-emerald-500" />
                <span className="text-xs text-muted-foreground">
                  Structured intake — never a chat window
                </span>
              </div>
            </div>
          </div>

          {/* Right: Case dashboard preview */}
          <div className="lg:col-span-7">
            <SampleCaseFile />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <SectionLabel>How it works</SectionLabel>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">
              A case manager, not a chatbot
            </h2>
          </div>
          <Link
            to="/about"
            className="text-sm font-medium text-accent hover:underline"
          >
            Learn more →
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <div
              key={s.title}
              className="rounded-lg border border-border bg-surface p-6"
            >
              <SectionLabel>Phase {String(i + 1).padStart(2, "0")}</SectionLabel>
              <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

const STEPS = [
  {
    title: "Structured interview",
    body: "The assistant asks focused questions — jurisdiction, timeline, parties, evidence — until your case file is complete.",
  },
  {
    title: "Rights & action plan",
    body: "You receive a plain-language summary of your rights and a checklist of the exact next steps to take.",
  },
  {
    title: "Documents & tracking",
    body: "Draft complaints, notices, and letters. Track deadlines and evidence in a single dashboard.",
  },
];

function SampleCaseFile() {
  return (
    <div className="animate-reveal overflow-hidden rounded-xl border border-border bg-surface shadow-2xl [animation-delay:150ms]">
      <div className="flex items-end justify-between border-b border-border bg-slate-50/60 px-8 py-6">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <StatusPill tone="accent">Active Review</StatusPill>
            <StatusPill tone="danger">High Priority</StatusPill>
          </div>
          <h3 className="text-2xl font-bold tracking-tight">
            Case #LRA-2024-0892
          </h3>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            Category: Unfair Dismissal / Employment Law
          </p>
        </div>
        <div className="text-right">
          <SectionLabel>Overall Progress</SectionLabel>
          <div className="mt-1 flex items-center gap-3">
            <span className="text-2xl font-bold">64%</span>
            <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full w-[64%] bg-accent" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid h-[560px] md:grid-cols-2">
        <div className="space-y-8 overflow-y-auto border-r border-border p-8">
          <div className="flex items-center justify-between">
            <SectionLabel>Case Timeline</SectionLabel>
            <span className="font-mono text-[10px] text-accent">
              Sample preview
            </span>
          </div>
          <div className="relative space-y-8 pl-6">
            <div className="absolute bottom-2 left-[7px] top-2 w-px bg-border" />
            {TIMELINE.map((t, i) => (
              <div
                key={t.date}
                className={`relative ${i > 0 ? "opacity-60" : ""}`}
              >
                <div
                  className={`absolute -left-[23px] top-1.5 size-2.5 rounded-full border-2 ${i === 0 ? "border-accent bg-surface shadow-[0_0_0_4px_white]" : "border-border bg-slate-100"}`}
                />
                <div className="space-y-1">
                  <div className="font-mono text-[10px] uppercase text-muted-foreground">
                    {t.date}
                  </div>
                  <div className="text-sm font-semibold">{t.title}</div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {t.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-8 overflow-y-auto bg-slate-50/40 p-8">
          <section className="space-y-4">
            <SectionLabel>Evidence Checklist</SectionLabel>
            <div className="space-y-2">
              <EvidenceRow name="Contract.pdf" state="verified" />
              <EvidenceRow name="Witness Statements" state="missing" />
              <EvidenceRow name="Salary Slips (3mo)" state="pending" />
            </div>
          </section>
          <section className="space-y-4">
            <SectionLabel>Immediate Actions</SectionLabel>
            <div className="space-y-3">
              <div className="border-l-4 border-accent bg-surface p-4 shadow-sm">
                <div className="mb-1 font-mono text-[10px] uppercase text-accent">
                  Step 02
                </div>
                <p className="text-sm font-semibold leading-tight">
                  Draft formal grievance letter using the AI generator.
                </p>
              </div>
              <div className="border-l-4 border-border/40 bg-surface p-4 shadow-sm">
                <div className="mb-1 font-mono text-[10px] uppercase text-muted-foreground">
                  Step 03
                </div>
                <p className="text-sm font-semibold leading-tight text-muted-foreground">
                  Schedule consultation with legal aid liaison.
                </p>
              </div>
            </div>
          </section>
          <section className="space-y-4">
            <SectionLabel>Trust Signals</SectionLabel>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-3.5 text-emerald-600" /> Case data
                stays in your browser
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-3.5 text-emerald-600" /> Bring
                your own AI provider key
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="size-3.5 text-accent" /> Draft documents
                editable before download
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

const TIMELINE = [
  {
    date: "Feb 14, 2024",
    title: "Initial Evidence Upload",
    body: "Employment contract and termination letter scanned and indexed.",
  },
  {
    date: "Feb 20, 2024",
    title: "Statutory Grievance Filing",
    body: "Deadline for employer response: 5 business days.",
  },
  {
    date: "Mar 05, 2024",
    title: "Tribunal Application",
    body: "Automated draft generation scheduled.",
  },
];

function EvidenceRow({
  name,
  state,
}: {
  name: string;
  state: "verified" | "missing" | "pending";
}) {
  const tone = state === "verified" ? "text-emerald-600" : state === "missing" ? "text-red-500" : "text-muted-foreground";
  return (
    <div className="flex items-center justify-between rounded border border-border bg-surface p-3 text-sm">
      <span className={`flex items-center gap-3 ${state !== "verified" ? "opacity-70" : ""}`}>
        <div
          className={`grid size-4 place-items-center rounded-sm border-2 ${state === "verified" ? "border-accent bg-accent" : "border-border"}`}
        >
          {state === "verified" ? (
            <div className="size-1.5 rounded-full bg-white" />
          ) : null}
        </div>
        {name}
      </span>
      <span className={`font-mono text-[10px] uppercase ${tone}`}>{state}</span>
    </div>
  );
}
