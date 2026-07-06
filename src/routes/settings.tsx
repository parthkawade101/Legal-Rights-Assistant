import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, XCircle } from "lucide-react";
import { SectionLabel } from "@/components/section-label";
import { aiStatus } from "@/lib/ai.functions";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [{ title: "Configure — Legal Rights Assistant" }],
  }),
  component: Settings,
});

function Settings() {
  const { data, refetch, isFetching } = useQuery({
    queryKey: ["ai-status"],
    queryFn: () => aiStatus(),
  });
  const configured = data?.configured;
  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <SectionLabel>Configuration</SectionLabel>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        Connect your AI provider
      </h1>
      <p className="mt-2 max-w-[60ch] text-sm text-muted-foreground">
        No provider credentials ship with this application. Set your own key on
        the server so requests are proxied without exposing the credential to
        the browser.
      </p>

      <div className="mt-8 rounded-lg border border-border bg-surface p-6">
        <div className="flex items-center gap-3">
          {configured ? (
            <>
              <CheckCircle2 className="size-5 text-emerald-600" />
              <div>
                <p className="font-semibold">AI is configured</p>
                <p className="font-mono text-xs text-muted-foreground">
                  Model: {data?.model}
                </p>
              </div>
            </>
          ) : (
            <>
              <XCircle className="size-5 text-amber-600" />
              <div>
                <p className="font-semibold">AI is not configured</p>
                <p className="text-xs text-muted-foreground">
                  Set the environment variables below and restart the server.
                </p>
              </div>
            </>
          )}
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="ml-auto rounded-md border border-border px-3 py-1 text-xs font-semibold"
          >
            {isFetching ? "Checking…" : "Re-check"}
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-lg border border-border bg-slate-50/60 p-6">
        <SectionLabel>Environment variables</SectionLabel>
        <pre className="mt-3 overflow-x-auto rounded-md bg-foreground p-4 font-mono text-xs text-surface">{`# Required
AI_API_KEY=

# Optional — defaults to OpenAI-compatible endpoint
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini`}</pre>
        <p className="mt-4 text-xs text-muted-foreground">
          The key is never sent to the browser. All AI calls are executed by
          the server function <code className="font-mono">aiChat</code> and
          only the response text reaches the client.
        </p>
      </div>
    </section>
  );
}
