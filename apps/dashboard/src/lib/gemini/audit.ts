import { z } from "zod";
import { gemini, MODEL } from "./client";

export const AuditResultSchema = z.object({
  score: z.number().min(0).max(100),
  verdict: z.enum(["dated", "broken", "ok", "good", "excellent"]),
  reasons: z.array(z.string()).min(1).max(5),
  shouldRebuild: z.boolean(),
});
export type AuditResult = z.infer<typeof AuditResultSchema>;

const PROMPT = `Sos un evaluador senior de webs para PyMEs argentinas. Te muestro 2 screenshots (mobile y desktop) de un sitio existente.

Evaluá EN ESPAÑOL contra estos criterios:
- Diseño: ¿se ve moderno o anticuado (2010s, plantilla Wix free, theme WP default)?
- Mobile: ¿responsive limpio o roto/desktop-only?
- Tipografía y jerarquía: ¿clara o caótica?
- Imágenes: ¿calidad pro o pixeladas/stock obvio?
- CTA: ¿hay un call-to-action claro (teléfono/WhatsApp/contacto)?
- Confianza: ¿genera profesionalismo o parece amateur?

Devolvé JSON estricto:
{
  "score": 0-100 (donde 100 es excelente, 0 ilegible/roto),
  "verdict": "dated" | "broken" | "ok" | "good" | "excellent",
  "reasons": [3 razones CORTAS en español rioplatense, max 12 palabras c/u],
  "shouldRebuild": boolean (true si score < 55)
}

Sé honesto, no condescendiente. Una PyME con un sitio decente pero feo merece score 45-60.`;

export async function auditScreenshots(
  mobilePng: Buffer,
  desktopPng: Buffer,
): Promise<AuditResult> {
  const res = await gemini.models.generateContent({
    model: MODEL,
    contents: [
      {
        role: "user",
        parts: [
          { text: PROMPT },
          {
            inlineData: {
              mimeType: "image/png",
              data: mobilePng.toString("base64"),
            },
          },
          {
            inlineData: {
              mimeType: "image/png",
              data: desktopPng.toString("base64"),
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  const text = res.text ?? "";
  const json = JSON.parse(text);
  return AuditResultSchema.parse(json);
}
