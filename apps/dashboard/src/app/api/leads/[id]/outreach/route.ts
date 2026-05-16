import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { leads, outreach, sites } from "@/lib/db/schema";
import { generateWhatsappMessage } from "@/lib/gemini/outreach";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const lead = await db.query.leads.findFirst({ where: eq(leads.id, id) });
  if (!lead) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const site = await db.query.sites.findFirst({
    where: eq(sites.leadId, lead.id),
  });
  const url =
    site?.publicUrl ??
    `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/leads/${lead.id}`;

  try {
    const message = await generateWhatsappMessage(lead, url, {
      auditReason: lead.websiteAuditReason,
    });

    await db.insert(outreach).values({
      leadId: lead.id,
      channel: "wa",
      message,
    });

    const phone = lead.phone?.replace(/[^0-9]/g, "") ?? "";
    const waUrl = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
      : null;

    return NextResponse.json({ message, waUrl });
  } catch (err) {
    const m = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: m }, { status: 500 });
  }
}
