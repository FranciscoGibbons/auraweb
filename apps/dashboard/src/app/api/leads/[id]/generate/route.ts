import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { leads, sites, templates } from "@/lib/db/schema";
import { generateSiteCopy } from "@/lib/gemini/copy";
import { ensureDefaultTemplate } from "@/lib/builder/template-registry";
import { rid, slugify } from "@/lib/utils";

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

  try {
    const template = await ensureDefaultTemplate();
    const data = await generateSiteCopy(lead);

    // 4-char suffix avoids collisions for businesses with the same name.
    const slug = `${slugify(lead.name)}-${rid()}`;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const publicUrl = `${appUrl}/s/${slug}`;

    const existing = await db.query.sites.findFirst({
      where: eq(sites.leadId, lead.id),
    });

    if (existing) {
      await db
        .update(sites)
        .set({
          dataJson: data,
          slug: existing.slug,
          publicUrl: `${appUrl}/s/${existing.slug}`,
          status: "ready",
          lastBuildAt: new Date(),
        })
        .where(eq(sites.id, existing.id));
    } else {
      await db.insert(sites).values({
        leadId: lead.id,
        templateId: template.id,
        slug,
        dataJson: data,
        r2Prefix: "",
        publicUrl,
        status: "ready",
        lastBuildAt: new Date(),
      });
    }

    await db
      .update(leads)
      .set({ status: "generated" })
      .where(eq(leads.id, lead.id));

    const site = await db.query.sites.findFirst({
      where: eq(sites.leadId, lead.id),
    });

    return NextResponse.json({ site });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
