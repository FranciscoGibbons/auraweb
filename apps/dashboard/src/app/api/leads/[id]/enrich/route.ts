import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { leads } from "@/lib/db/schema";
import { enrichFromUrl } from "@/lib/scraper/enrich";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const lead = await db.query.leads.findFirst({ where: eq(leads.id, id) });
  if (!lead) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (!lead.website)
    return NextResponse.json({ error: "no_website" }, { status: 400 });

  try {
    const enrichment = await enrichFromUrl(lead.website);
    await db
      .update(leads)
      .set({
        email: enrichment.emails[0] ?? lead.email,
        instagram: enrichment.instagram ?? lead.instagram,
        facebook: enrichment.facebook ?? lead.facebook,
        enrichedAt: new Date(),
        status: lead.status === "new" ? "enriched" : lead.status,
      })
      .where(eq(leads.id, id));
    return NextResponse.json({ enrichment });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
