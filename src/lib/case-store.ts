// Client-only local case store. Persists to localStorage so the app works
// out of the box without a database. Swap the internals for an API later.
import { useSyncExternalStore } from "react";

export type Priority = "low" | "medium" | "high";
export type Status = "intake" | "active" | "awaiting" | "closed";
export type Risk = "low" | "medium" | "high";

export interface InterviewMessage {
  role: "assistant" | "user";
  content: string;
  at: number;
}

export interface ActionStep {
  id: string;
  title: string;
  detail?: string;
  done: boolean;
}

export interface EvidenceItem {
  id: string;
  name: string;
  category: string;
  status: "verified" | "pending" | "missing";
  addedAt: number;
  note?: string;
}

export interface GeneratedDoc {
  id: string;
  kind: string;
  title: string;
  body: string;
  createdAt: number;
}

export interface CaseFile {
  id: string;
  reference: string;
  title: string;
  category: string;
  jurisdiction: string;
  summary: string;
  status: Status;
  priority: Priority;
  risk: Risk;
  createdAt: number;
  updatedAt: number;
  interview: InterviewMessage[];
  intakeAnswers: Record<string, string>;
  actionPlan: ActionStep[];
  evidence: EvidenceItem[];
  documents: GeneratedDoc[];
  deadlines: { id: string; label: string; dueAt: number }[];
  rightsSummary?: string;
}

const KEY = "lra.cases.v1";
const listeners = new Set<() => void>();

let cache: CaseFile[] = [];
let lastRaw: string | null = null;

function read(): CaseFile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === lastRaw) return cache;
    lastRaw = raw;
    cache = raw ? (JSON.parse(raw) as CaseFile[]) : [];
    return cache;
  } catch {
    return cache;
  }
}

function write(next: CaseFile[]) {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(next);
  window.localStorage.setItem(KEY, raw);
  lastRaw = raw;
  cache = next;
  listeners.forEach((l) => l());
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useCases(): CaseFile[] {
  return useSyncExternalStore(
    subscribe,
    () => read(),
    () => [],
  );
}

export function useCase(id: string | undefined): CaseFile | undefined {
  const cases = useCases();
  return cases.find((c) => c.id === id);
}

export function getCase(id: string) {
  return read().find((c) => c.id === id);
}

export function createCase(input: Partial<CaseFile> & { category: string }): CaseFile {
  const now = Date.now();
  const id = crypto.randomUUID();
  const year = new Date().getFullYear();
  const reference = `LRA-${year}-${String(read().length + 1).padStart(4, "0")}`;
  const c: CaseFile = {
    status: "intake",
    priority: "medium",
    risk: "medium",
    jurisdiction: "",
    summary: "",
    title: `New ${input.category} case`,
    interview: [],
    intakeAnswers: {},
    actionPlan: [],
    evidence: [],
    documents: [],
    deadlines: [],
    ...input,
    id,
    reference,
    createdAt: now,
    updatedAt: now,
  } as CaseFile;
  write([c, ...read()]);
  return c;
}

export function updateCase(id: string, patch: Partial<CaseFile>) {
  const list = read().map((c) =>
    c.id === id ? { ...c, ...patch, updatedAt: Date.now() } : c,
  );
  write(list);
}

export function deleteCase(id: string) {
  write(read().filter((c) => c.id !== id));
}

export function progress(c: CaseFile): number {
  const steps = c.actionPlan.length || 0;
  const done = c.actionPlan.filter((s) => s.done).length;
  const evidenceScore = c.evidence.length
    ? c.evidence.filter((e) => e.status === "verified").length / c.evidence.length
    : 0;
  const stepScore = steps ? done / steps : 0;
  const base = Math.round((stepScore * 0.6 + evidenceScore * 0.4) * 100);
  if (!steps && !c.evidence.length) return c.interview.length ? 15 : 5;
  return Math.max(base, 10);
}