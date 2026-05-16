import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { db } from "@/lib/db/client";
import { sites, leads } from "@/lib/db/schema";
import { SiteDataSchema } from "@/lib/gemini/copy";
import { pickGallery, pickHeroImage } from "@/lib/builder/template-registry";
import { BoldEditorial } from "@/components/site-templates/BoldEditorial";

export const dynamic = "force-dynamic";

async function loadSite(slug: string) {
  const site = await db.query.sites.findFirst({
    where: eq(sites.slug, slug),
  });
  if (!site) return null;
  const lead = await db.query.leads.findFirst({
    where: eq(leads.id, site.leadId),
  });
  if (!lead) return null;
  const data = SiteDataSchema.parse(site.dataJson);
  return { site, lead, data };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const r = await loadSite(slug);
  if (!r) return { title: "Sitio no encontrado" };
  return {
    title: `${r.data.business.name} — ${r.data.business.tagline}`,
    description: r.data.hero.subtitle,
  };
}

export default async function GeneratedSitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const r = await loadSite(slug);
  if (!r) notFound();

  const hero = pickHeroImage(r.lead.primaryCategory);
  const gallery = pickGallery(r.lead.primaryCategory);

  return (
    <BoldEditorial
      data={r.data}
      lead={r.lead}
      heroImage={hero}
      gallery={gallery}
    />
  );
}
