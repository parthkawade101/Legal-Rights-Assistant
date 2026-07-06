import { Link } from "@tanstack/react-router";
import { Scale } from "lucide-react";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/start-case", label: "Start Case" },
  { to: "/cases", label: "My Cases" },
  { to: "/documents", label: "Documents" },
  { to: "/resources", label: "Resources" },
  { to: "/about", label: "About" },
] as const;

export function SiteNav() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-sm bg-foreground text-surface">
              <Scale className="size-4" />
            </span>
            <span className="text-sm font-bold tracking-tight">
              LEGAL RIGHTS ASSISTANT
            </span>
          </Link>
          <div className="hidden items-center gap-6 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground" }}
                activeOptions={{ exact: item.to === "/" }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-[10px] uppercase tracking-widest text-muted-foreground sm:inline">
            System Status: Ready
          </span>
          <Link
            to="/settings"
            className="rounded-sm bg-foreground px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-foreground/90"
          >
            Configure
          </Link>
        </div>
      </div>
    </nav>
  );
}