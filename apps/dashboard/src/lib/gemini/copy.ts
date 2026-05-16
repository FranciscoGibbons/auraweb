import { z } from "zod";
import { gemini, MODEL } from "./client";
import type { Lead } from "@/lib/db/schema";

export const SiteDataSchema = z.object({
  business: z.object({
    name: z.string(),
    tagline: z.string(),
    category: z.string(),
  }),
  hero: z.object({
    eyebrow: z.string(),
    title: z.string(),
    subtitle: z.string(),
    ctaText: z.string(),
  }),
  services: z
    .array(
      z.object({
        title: z.string(),
        description: z.string(),
      }),
    )
    .min(3)
    .max(6),
  about: z.object({
    heading: z.string(),
    paragraphs: z.array(z.string()).min(1).max(3),
  }),
  whyUs: z
    .array(
      z.object({
        title: z.string(),
        description: z.string(),
      }),
    )
    .min(3)
    .max(4),
  contact: z.object({
    heading: z.string(),
    subtitle: z.string(),
  }),
});
export type SiteData = z.infer<typeof SiteDataSchema>;

const SCHEMA_HINT = `{
  "business": { "name": "...", "tagline": "frase corta de 4-7 palabras", "category": "rubro" },
  "hero": {
    "eyebrow": "Etiqueta superior (ej: 'Constructora en Rosario')",
    "title": "Headline principal 5-10 palabras, fuerte y emocional",
    "subtitle": "Subtítulo 1-2 oraciones, beneficio claro al cliente",
    "ctaText": "Texto del botón principal (ej: 'Pedí tu presupuesto')"
  },
  "services": [
    { "title": "Servicio 1", "description": "1 oración explicando el valor" },
    ... (mínimo 3, máximo 6)
  ],
  "about": {
    "heading": "Sobre nosotros / Quiénes somos",
    "paragraphs": ["2-3 párrafos de 2-3 oraciones cada uno"]
  },
  "whyUs": [
    { "title": "Diferencial 1 (ej: 'Trato directo')", "description": "explicación 1 oración" },
    ... (3-4 items)
  ],
  "contact": {
    "heading": "Hablemos / Contactanos",
    "subtitle": "1 oración invitando al contacto"
  }
}`;

export async function generateSiteCopy(lead: Lead): Promise<SiteData> {
  const prompt = `Sos un copywriter senior para PyMEs argentinas. Vas a generar el contenido COMPLETO de un sitio web one-pager para este negocio.

DATOS DEL NEGOCIO:
- Nombre: ${lead.name}
- Rubro: ${lead.primaryCategory ?? "negocio local"}
- Ubicación: ${lead.address ?? "Argentina"}
- Categorías: ${(lead.categories ?? []).join(", ") || "—"}
${lead.rating ? `- Rating Google: ${lead.rating} (${lead.ratingCount ?? "?"} reseñas)` : ""}

CRITERIOS:
- Tono: profesional cálido, rioplatense ("vos", "te ofrecemos"), nada acartonado.
- NO inventes datos específicos (años de experiencia exactos, premios, nombres de clientes). Sé veraz pero atractivo.
- Beneficios > features.
- Si el rubro es construcción/inmobiliaria → emocional + confianza.
- Si es gastro → sensorial, apetitoso.
- Si es estética/peluquería → resultados visibles, autoestima.
- Si es taller → confianza, transparencia, garantía.
- Servicios deben ser razonables para el rubro.

Devolvé JSON estricto siguiendo EXACTAMENTE este esquema:
${SCHEMA_HINT}

Todo el copy en español rioplatense.`;

  const res = await gemini.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.85,
    },
  });
  const json = JSON.parse(res.text ?? "");
  return SiteDataSchema.parse(json);
}
