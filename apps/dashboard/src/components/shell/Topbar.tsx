export function Topbar() {
  return (
    <header className="flex h-14 items-center justify-between border-b border-ink-700 bg-ink-900/40 px-6 backdrop-blur">
      <div className="flex items-center gap-2 text-xs text-ink-300">
        <span className="size-1.5 rounded-full bg-[--color-lime-aura] shadow-[0_0_8px_rgba(200,255,77,0.8)]" />
        <span className="font-mono">local · v0.0.0</span>
      </div>
    </header>
  );
}
