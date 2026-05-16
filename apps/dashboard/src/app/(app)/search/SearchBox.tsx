"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { SearchIcon, Loader2Icon } from "lucide-react";

export function SearchBox() {
  const router = useRouter();
  const params = useSearchParams();
  const initial = params.get("q") ?? "";
  const [value, setValue] = useState(initial);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // If ?q=... is present, autofill but don't auto-submit (user confirms).
  useEffect(() => {
    setValue(initial);
  }, [initial]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const query = value.trim();
    if (query.length < 2) return;

    startTransition(async () => {
      try {
        const res = await fetch("/api/scrape", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query }),
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error ?? `HTTP ${res.status}`);
        }
        const { jobId } = (await res.json()) as { jobId: string };
        router.push(`/search/${jobId}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : "error inesperado");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2">
      <div className="group relative">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-300 transition-colors group-focus-within:text-[--color-lime-aura]" />
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="constructoras en rosario"
          disabled={pending}
          className="h-14 w-full rounded-xl border border-ink-600 bg-ink-900 pl-11 pr-32 text-base outline-none transition-all focus:border-[--color-lime-aura] focus:ring-4 focus:ring-[--color-lime-aura]/15"
        />
        <button
          type="submit"
          disabled={pending || value.trim().length < 2}
          className="glow-lime absolute right-2 top-1/2 inline-flex h-10 -translate-y-1/2 items-center gap-1.5 rounded-lg bg-[--color-lime-aura] px-4 text-sm font-medium text-ink-900 transition-transform hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
        >
          {pending ? (
            <>
              <Loader2Icon className="size-4 animate-spin" />
              Buscando…
            </>
          ) : (
            <>Buscar</>
          )}
        </button>
      </div>
      {error && (
        <p className="text-xs text-[--color-destructive]">⚠️ {error}</p>
      )}
    </form>
  );
}
