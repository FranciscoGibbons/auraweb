import Link from "next/link";
import { db } from "@/lib/db/client";
import { scrapeJobs } from "@/lib/db/schema";
import { sql } from "drizzle-orm";
import { SearchBox } from "./SearchBox";

export const metadata = { title: "Buscar" };
export const dynamic = "force-dynamic";

function fmtTime(d: Date) {
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export default async function SearchPage() {
  const recent = await db
    .select()
    .from(scrapeJobs)
    .orderBy(sql`${scrapeJobs.createdAt} desc`)
    .limit(20);

  return (
    <div className="relative flex h-full flex-col">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[40%]"
        style={{
          background:
            "radial-gradient(50% 80% at 50% 0%, rgba(200,255,77,0.10) 0%, rgba(200,255,77,0) 70%)",
        }}
      />

      <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-6 pt-20">
        <h1 className="text-balance text-center text-4xl font-semibold tracking-tight md:text-5xl">
          Encontrá <span className="text-[--color-lime-aura] text-glow-lime">tu próximo cliente</span>.
        </h1>
        <p className="mt-3 max-w-md text-center text-sm text-ink-200">
          Escribí lo que buscás y dónde. Aura scrapea Google Maps en segundos.
        </p>

        <div className="mt-10 w-full">
          <SearchBox />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
          {[
            "constructoras en rosario",
            "pizzerías en palermo",
            "talleres mecánicos en córdoba",
            "estética en mendoza",
          ].map((s) => (
            <Suggestion key={s} text={s} />
          ))}
        </div>
      </div>

      <div className="mx-auto mt-16 w-full max-w-2xl px-6 pb-16">
        <h2 className="mb-3 text-xs font-medium uppercase tracking-wider text-ink-300">
          Búsquedas recientes
        </h2>
        {recent.length === 0 ? (
          <div className="rounded-lg border border-dashed border-ink-600 px-4 py-8 text-center text-sm text-ink-300">
            Todavía no buscaste nada. Probá con una sugerencia ↑
          </div>
        ) : (
          <ul className="divide-y divide-ink-700 overflow-hidden rounded-lg border border-ink-700 bg-ink-900/40">
            {recent.map((j) => (
              <li key={j.id}>
                <Link
                  href={`/search/${j.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-ink-800"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm">{j.query}</div>
                    <div className="mt-0.5 text-xs text-ink-300">
                      {fmtTime(j.createdAt)} · {j.totalResults} leads
                      {j.costUsd > 0 && (
                        <>
                          {" · "}
                          <span className="font-mono">${j.costUsd.toFixed(4)}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <StatusPill status={j.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Suggestion({ text }: { text: string }) {
  return (
    <Link
      href={`/search?q=${encodeURIComponent(text)}`}
      className="rounded-full border border-ink-600 bg-ink-800/40 px-2.5 py-1 text-xs text-ink-200 transition-colors hover:border-ink-400 hover:text-foreground"
    >
      {text}
    </Link>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    done: "bg-[--color-lime-aura]/15 text-[--color-lime-aura]",
    running: "bg-amber-400/15 text-amber-300",
    failed: "bg-red-500/15 text-red-300",
    pending: "bg-ink-700 text-ink-300",
  };
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${map[status] ?? "bg-ink-700 text-ink-300"}`}
    >
      {status}
    </span>
  );
}
