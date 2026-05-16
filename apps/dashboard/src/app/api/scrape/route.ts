import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { leads, scrapeJobs, type NewLead } from "@/lib/db/schema";
import { searchPlacesAllPages } from "@/lib/serper/client";
import { eq, sql } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  query: z.string().min(2).max(200),
});

const SERPER_PRICE_PER_QUERY = 0.0003; // $0.30 / 1k

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_query" }, { status: 400 });
  }
  const query = parsed.data.query.trim();

  const [job] = await db
    .insert(scrapeJobs)
    .values({ query, status: "running" })
    .returning();
  if (!job) {
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }

  try {
    const { places, calls } = await searchPlacesAllPages(query, 5);

    const inserts: NewLead[] = places
      .filter((p) => p.placeId || p.cid || p.fid)
      .map((p) => ({
        scrapeJobId: job.id,
        placeId: (p.placeId ?? p.cid ?? p.fid)!,
        name: p.title,
        address: p.address,
        lat: p.latitude,
        lng: p.longitude,
        phone: p.phoneNumber,
        website: p.website,
        rating: p.rating,
        ratingCount: p.ratingCount,
        categories: p.categories ?? (p.category ? [p.category] : []),
        primaryCategory: p.category ?? p.categories?.[0],
        hasWebsite: Boolean(p.website),
      }));

    let inserted = 0;
    if (inserts.length > 0) {
      const res = await db
        .insert(leads)
        .values(inserts)
        .onConflictDoNothing({ target: leads.placeId })
        .returning({ id: leads.id });
      inserted = res.length;
    }

    await db
      .update(scrapeJobs)
      .set({
        status: "done",
        totalResults: inserted,
        serperCalls: calls,
        costUsd: calls * SERPER_PRICE_PER_QUERY,
        finishedAt: new Date(),
      })
      .where(eq(scrapeJobs.id, job.id));

    return NextResponse.json({
      jobId: job.id,
      totalResults: inserted,
      seen: places.length,
      calls,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await db
      .update(scrapeJobs)
      .set({
        status: "failed",
        errorMessage: message,
        finishedAt: new Date(),
      })
      .where(eq(scrapeJobs.id, job.id));
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  const recent = await db
    .select({
      id: scrapeJobs.id,
      query: scrapeJobs.query,
      status: scrapeJobs.status,
      totalResults: scrapeJobs.totalResults,
      costUsd: scrapeJobs.costUsd,
      createdAt: scrapeJobs.createdAt,
    })
    .from(scrapeJobs)
    .orderBy(sql`${scrapeJobs.createdAt} desc`)
    .limit(20);
  return NextResponse.json({ jobs: recent });
}
