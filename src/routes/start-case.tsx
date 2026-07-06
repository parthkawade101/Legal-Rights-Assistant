import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { AiStatusBanner } from "@/components/ai-status-banner";
import { SectionLabel } from "@/components/section-label";
import { CATEGORIES, findCategory } from "@/lib/legal-categories";
import { aiChat, type ChatMessage } from "@/lib/ai.functions";
import { createCase, updateCase, type ActionStep } from "@/lib/case-store";

const searchSchema = z.object({
  category: z.string().optional(),
});

export const Route = createFileRoute("/start-case")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Start a Case — Legal Rights Assistant" },
      {
        name: "description",
        content:
          "Answer a structured intake interview and open a fully organized legal case file.",
      },
    ],
  }),
  component: StartCase,
});

const BASE_QUESTIONS = [
  {
    key: "summary",
    label: "In one or two sentences, describe what happened.",
  },
  {
    key: "jurisdiction",
    label: "Where did this happen? Country, state or province, and city.",
  },
  {
    key: "when",
    label: "When did this happen, and when did you first notice the harm?",
  },
  {
    key: "parties",
    label: "Who is involved? Names, roles, and relationship to you.",
  },
  {
    key: "evidence",
    label:
      "What supporting documents, messages, or records do you already have?",
  },
  {
    key: "witnesses",
    label: "Are there witnesses who saw or heard what happened?",
  },
  {
    key: "urgency",
    label:
      "How urgent is this? Are there upcoming deadlines, hearings, or notices?",
  },
  {
    key: "outcome",
    label: "What outcome would resolve this for you?",
  },
] as const;

function StartCase() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [categoryId, setCategoryId] = useState<string>(search.category ?? "");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const category = categoryId ? findCategory(categoryId) : null;

  const total = BASE_QUESTIONS.length;
  const current = BASE_QUESTIONS[step];
  const progressPct = Math.round((step / total) * 100);

  const canSubmitAnswer = draft.trim().length > 0;

  function submitAnswer() {
    if (!current || !canSubmitAnswer) return;
    const next = { ...answers, [current.key]: draft.trim() };
    setAnswers(next);
    setDraft("");
    if (step + 1 < total) {
      setStep(step + 1);
    } else {
      void finalize(next);
    }
  }

  async function finalize(all: Record<string, string>) {
    if (!category) return;
    setAnalyzing(true);
    setError(null);
    const c = createCase({
      category: category.id,
      title:
        all.summary?.slice(0, 80) ?? `New ${category.label.toLowerCase()} case`,
      summary: all.summary ?? "",
      jurisdiction: all.jurisdiction ?? "",
      intakeAnswers: all,
      status: "active",
    });

    const messages: ChatMessage[] = [
      {
        role: "system",
        content:
          "You are an AI legal case manager, not a lawyer. Distinguish legal information from professional legal advice. Produce concise, plain-language output.",
      },
      {
        role: "user",
        content: `Category: ${category.label}\n\nIntake answers:\n${Object.entries(
          all,
        )
          .map(([k, v]) => `- ${k}: ${v}`)
          .join("\n")}\n\nRespond with a compact JSON object using this exact shape and no prose:\n{\n  "priority": "low"|"medium"|"high",\n  "risk": "low"|"medium"|"high",\n  "rights_summary": "3-6 sentence plain-language summary of the user's rights and relevant legal framework",\n  "action_plan": [{"title": "...", "detail": "..."}, ...5-8 items],\n  "missing_evidence": ["short evidence item", ...],\n  "deadlines": [{"label": "...", "days_from_now": number}]\n}`,
      },
    ];

    const result = await aiChat({ data: { messages, temperature: 0.3 } });

    if (!result.ok) {
      // Save a manual fallback plan so the user still has a working case file.
      const fallbackSteps: ActionStep[] = [
        {
          id: crypto.randomUUID(),
          title: "Collect all supporting documents",
          detail:
            "Contracts, receipts, emails, screenshots — anything that supports the timeline you described.",
          done: false,
        },
        {
          id: crypto.randomUUID(),
          title: "Write a written timeline of events",
          done: false,
        },
        {
          id: crypto.randomUUID(),
          title: "Identify witnesses and take statements",
          done: false,
        },
        {
          id: crypto.randomUUID(),
          title: "Draft a formal complaint letter",
          done: false,
        },
        {
          id: crypto.randomUUID(),
          title: "Contact the relevant regulator or legal aid clinic",
          done: false,
        },
      ];
      updateCase(c.id, {
        actionPlan: fallbackSteps,
        rightsSummary:
          "AI analysis is not configured, so this case file uses a general-purpose action plan. Configure your AI provider key to generate a tailored rights summary and plan.",
      });
      setError(result.error);
      setAnalyzing(false);
      navigate({ to: "/cases/$id", params: { id: c.id } });
      return;
    }

    try {
      const parsed = extractJson(result.content) as {
        priority?: "low" | "medium" | "high";
        risk?: "low" | "medium" | "high";
        rights_summary?: string;
        action_plan?: { title: string; detail?: string }[];
        missing_evidence?: string[];
        deadlines?: { label: string; days_from_now: number }[];
      };
      updateCase(c.id, {
        priority: parsed.priority ?? "medium",
        risk: parsed.risk ?? "medium",
        rightsSummary: parsed.rights_summary,
        actionPlan:
          parsed.action_plan?.map((s) => ({
            id: crypto.randomUUID(),
            title: s.title,
            detail: s.detail,
            done: false,
          })) ?? [],
        evidence:
          parsed.missing_evidence?.map((label) => ({
            id: crypto.randomUUID(),
            name: label,
            category: "requested",
            status: "missing" as const,
            addedAt: Date.now(),
          })) ?? [],
        deadlines:
          parsed.deadlines?.map((d) => ({
            id: crypto.randomUUID(),
            label: d.label,
            dueAt: Date.now() + d.days_from_now * 24 * 60 * 60 * 1000,
          })) ?? [],
      });
    } catch (e) {
      updateCase(c.id, {
        rightsSummary: result.content.slice(0, 2000),
      });
    }
    setAnalyzing(false);
    navigate({ to: "/cases/$id", params: { id: c.id } });
  }

  return (
    <>
      <AiStatusBanner />
      <section className="mx-auto max-w-4xl px-6 py-16">
        {!category ? (
          <CategoryPicker onPick={setCategoryId} />
        ) : analyzing ? (
          <Analyzing />
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <SectionLabel>Intake — {category.label}</SectionLabel>
                <h1 className="mt-2 text-3xl font-bold tracking-tight">
                  Question {step + 1} of {total}
                </h1>
              </div>
              <button
                onClick={() => setCategoryId("")}
                className="text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                ← Change category
              </button>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-accent transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="rounded-lg border border-border bg-surface p-8 shadow-sm">
              <SectionLabel>Assistant asks</SectionLabel>
              <p className="mt-3 text-xl font-semibold leading-snug">
                {current.label}
              </p>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    submitAnswer();
                  }
                }}
                rows={5}
                placeholder="Answer in your own words. Facts, dates, names — anything you know."
                className="mt-6 w-full resize-none rounded-md border border-border bg-background p-4 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Press ⌘/Ctrl + Enter to continue
                </span>
                <div className="flex gap-2">
                  {step > 0 && (
                    <button
                      onClick={() => setStep(step - 1)}
                      className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-slate-50"
                    >
                      Back
                    </button>
                  )}
                  <button
                    disabled={!canSubmitAnswer}
                    onClick={submitAnswer}
                    className="flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground shadow-sm shadow-accent/20 transition-opacity disabled:opacity-40"
                  >
                    {step + 1 === total ? "Analyze case" : "Next question"}
                    <ArrowRight className="size-4" />
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-600">
                {error} — a case file was created with a general action plan.
              </p>
            )}

            <PreviousAnswers answers={answers} />
          </div>
        )}
      </section>
    </>
  );
}

function CategoryPicker({ onPick }: { onPick: (id: string) => void }) {
  return (
    <div className="space-y-8">
      <div>
        <SectionLabel>Step 01 — Category</SectionLabel>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          What kind of legal problem is this?
        </h1>
        <p className="mt-2 max-w-[60ch] text-sm text-muted-foreground">
          This helps the assistant apply the right questions, evidence
          checklists, and document templates.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => onPick(c.id)}
            className="group flex items-start gap-4 rounded-lg border border-border bg-surface p-6 text-left transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-md"
          >
            <span className="grid size-10 place-items-center rounded-md bg-slate-100 text-foreground group-hover:bg-accent/10 group-hover:text-accent">
              <c.icon className="size-5" />
            </span>
            <span>
              <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {c.code}
              </span>
              <span className="block text-base font-semibold">{c.label}</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {c.blurb}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function PreviousAnswers({ answers }: { answers: Record<string, string> }) {
  const entries = useMemo(
    () =>
      BASE_QUESTIONS.filter((q) => answers[q.key]).map((q) => ({
        key: q.key,
        label: q.label,
        value: answers[q.key],
      })),
    [answers],
  );
  if (!entries.length) return null;
  return (
    <div className="rounded-lg border border-border bg-slate-50/60 p-6">
      <SectionLabel>Answers collected</SectionLabel>
      <ul className="mt-4 space-y-4">
        {entries.map((e) => (
          <li key={e.key}>
            <p className="text-xs font-medium text-muted-foreground">
              {e.label}
            </p>
            <p className="mt-1 text-sm">{e.value}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Analyzing() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-border bg-surface p-16 text-center">
      <Sparkles className="size-8 text-accent" />
      <h2 className="text-xl font-semibold">Analyzing your case file…</h2>
      <p className="max-w-[40ch] text-sm text-muted-foreground">
        Assessing rights, generating an action plan, and identifying missing
        evidence.
      </p>
      <Loader2 className="size-5 animate-spin text-accent" />
    </div>
  );
}

function extractJson(raw: string): unknown {
  const trimmed = raw.trim();
  // Handle ```json blocks
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]+?)```/i);
  const source = fence ? fence[1] : trimmed;
  const first = source.indexOf("{");
  const last = source.lastIndexOf("}");
  if (first === -1 || last === -1) return {};
  return JSON.parse(source.slice(first, last + 1));
}