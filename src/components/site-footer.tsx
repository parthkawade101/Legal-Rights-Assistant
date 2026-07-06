export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-surface py-12">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 md:grid-cols-4">
        <div className="space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Data Policy
          </div>
          <p className="text-xs">
            Your case files are stored locally in your browser by default. You
            control what leaves your device.
          </p>
        </div>
        <div className="space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            AI Transparency
          </div>
          <p className="text-xs">
            The assistant surfaces legal information — not professional legal
            advice — and always shows its reasoning.
          </p>
        </div>
        <div className="space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Configuration
          </div>
          <p className="text-xs">
            Bring your own AI provider key. No credentials ship with this
            application.
          </p>
        </div>
        <div className="space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Support
          </div>
          <p className="text-xs">
            For institutional deployments, contact your legal aid coordinator.
          </p>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-7xl px-6 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
        © {new Date().getFullYear()} Legal Rights Assistant · Independent project
      </div>
    </footer>
  );
}