import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { leads } from "@/lib/db/schema";
import { captureShots } from "@/lib/screenshot/playwright";
import { auditScreenshots } from "@/lib/gemini/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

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
    const shots = await captureShots(lead.website);
    const result = await auditScreenshots(shots.mobile, shots.desktop);

    await db
      .update(leads)
      .set({
        websiteAuditScore: result.score,
        websiteAuditReason: result.reasons.join(" · "),
        auditedAt: new Date(),
        status: result.shouldRebuild ? "audited" : lead.status,
      })
      .where(eq(leads.id, id));

    return NextResponse.json({ result });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
