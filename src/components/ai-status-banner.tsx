import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { aiStatus } from "@/lib/ai.functions";

export function AiStatusBanner() {
  const { data } = useQuery({
    queryKey: ["ai-status"],
    queryFn: () => aiStatus(),
    staleTime: 60_000,
  });
  if (!data || data.configured) return null;
  return (
    <div className="border-b border-amber-200 bg-amber-50/70">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-6 py-2 text-xs text-amber-900">
        <AlertTriangle className="size-3.5" />
        <span>
          The assistant is running in offline mode. Add your own AI provider key
          to enable interviews and document generation.
        </span>
        <Link to="/settings" className="ml-auto font-semibold underline">
          Configure
        </Link>
      </div>
    </div>
  );
}