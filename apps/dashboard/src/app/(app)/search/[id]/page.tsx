import { notFound } from "next/navigation";
import Link from "next/link";
import { eq, sql } from "drizzle-orm";
import { ArrowLeftIcon, GlobeIcon, PhoneIcon, StarIcon } from "lucide-react";
import { db } from "@/lib/db/client";
import { leads, scrapeJobs } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export default async function JobResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const job = await db.query.scrapeJobs.findFirst({
    where: eq(scrapeJobs.id, id),
  });
  if (!job) notFound();

  const rows = await db
    .select()
    .from(leads)
    .where(eq(leads.scrapeJobId, job.id))
    .orderBy(
      sql`CASE WHEN ${leads.hasWebsite} = 0 THEN 0 ELSE 1 END`,
      sql`${leads.ratingCount} desc nulls last`,
    );

  const withWeb = rows.filter((r) => r.hasWebsite).length;
  const withoutWeb = rows.length - withWeb;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-ink-700 px-6 py-4">
        <Link
          href="/search"
          className="mb-2 inline-flex items-center gap-1.5 text-xs text-ink-300 hover:text-foreground"
        >
          <ArrowLeftIcon className="size-3.5" /> Buscar otra cosa
        </Link>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{job.query}</h1>
            <p className="mt-1 text-sm text-ink-200">
              {rows.length} leads · {withoutWeb} sin web ·{" "}
              <span className="font-mono text-xs">${job.costUsd.toFixed(4)}</span>{" "}
              en {job.serperCalls} calls
            </p>
          </div>
          <StatusBadge status={job.status} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {rows.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-ink-300">
            <span className="text-3xl">🫥</span>
            <p>Serper no encontró nada para esta búsqueda.</p>
            <p className="text-xs text-ink-400">
              Probá agregar el lugar (ej. "constructoras en rosario centro").
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-ink-700">
            {rows.map((l) => (
              <LeadRow key={l.id} lead={l} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function LeadRow({
  lead,
}: {
  lead: {
    id: string;
    name: string;
    address: string | null;
    phone: string | null;
    website: string | null;
    rating: number | null;
    ratingCount: number | null;
    primaryCategory: string | null;
    hasWebsite: boolean;
  };
}) {
  return (
    <li className="group px-6 py-4 transition-colors hover:bg-ink-900/60">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-medium">{lead.name}</h3>
            {!lead.hasWebsite && (
              <span className="shrink-0 rounded-full bg-[--color-lime-aura]/15 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[--color-lime-aura]">
                sin web
              </span>
            )}
          </div>
          {lead.primaryCategory && (
            <div className="mt-0.5 text-xs text-ink-300">{lead.primaryCategory}</div>
          )}
          {lead.address && (
            <div className="mt-1 truncate text-xs text-ink-300">{lead.address}</div>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-ink-200">
            {lead.phone && (
              <a
                href={`tel:${lead.phone}`}
                className="inline-flex items-center gap-1.5 hover:text-foreground"
              >
                <PhoneIcon className="size-3" /> {lead.phone}
              </a>
            )}
            {lead.website && (
              <a
                href={lead.website}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 truncate hover:text-foreground"
              >
                <GlobeIcon className="size-3" />
                <span className="max-w-[260px] truncate">{lead.website.replace(/^https?:\/\//, "")}</span>
              </a>
            )}
            {lead.rating != null && (
              <span className="inline-flex items-center gap-1 text-amber-300">
                <StarIcon className="size-3 fill-amber-300 stroke-amber-300" />
                <span className="font-mono">{lead.rating.toFixed(1)}</span>
                {lead.ratingCount != null && (
                  <span className="text-ink-300">({lead.ratingCount})</span>
                )}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
          {lead.phone && (
            <a
              href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noreferrer noopener"
              className="rounded-md border border-ink-600 px-2.5 py-1 text-xs text-ink-200 hover:bg-ink-800"
            >
              WhatsApp
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    done: "bg-[--color-lime-aura]/15 text-[--color-lime-aura]",
    running: "bg-amber-400/15 text-amber-300",
    failed: "bg-red-500/15 text-red-300",
    pending: "bg-ink-700 text-ink-300",
  };
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium uppercase tracking-wider ${map[status] ?? "bg-ink-700 text-ink-300"}`}
    >
      {status}
    </span>
  );
}
