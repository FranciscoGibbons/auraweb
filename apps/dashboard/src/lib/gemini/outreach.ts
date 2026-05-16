import { gemini, MODEL } from "./client";
import type { Lead } from "@/lib/db/schema";

export async function generateWhatsappMessage(
  lead: Lead,
  siteUrl: string,
  options: { auditReason?: string | null } = {},
): Promise<string> {
  const prompt = `Generá un mensaje de WhatsApp para mandarle a este negocio ofreciéndole un sitio web que ya hicimos en muestra.

DATOS:
- Negocio: ${lead.name}
- Rubro: ${lead.primaryCategory ?? "local"}
- Tiene web actual: ${lead.hasWebsite ? "sí" : "no"}
${options.auditReason ? `- Problema de su web actual: ${options.auditReason}` : ""}
- URL de la muestra que ya armamos: ${siteUrl}

REGLAS:
- Español rioplatense, tuteo ("vos"), tono amistoso pero pro.
- 4-6 líneas máximo. Saludo + qué hicimos + por qué los elegimos + link + CTA suave.
- NO usés signos de exclamación múltiples, no parezcas spam.
- Mencioná el nombre del negocio.
- Cerrá con una pregunta abierta (NO "¿les interesa?" — algo más natural tipo "¿te tiro un café virtual y te lo muestro?").
- Devolvé SOLO el mensaje, sin comillas, sin prefacio.

Ejemplo de tono (NO copiar literal):
"Hola, soy Fran. Vi [Negocio] en Google Maps y me gustó el laburo que hacen. Les armé una muestra de cómo podría ser su sitio web hoy: <link>. Lo hice gratis porque queremos sumarlos como caso de muestra. Si te copa, lo charlamos."`;

  const res = await gemini.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: { temperature: 0.75 },
  });
  return (res.text ?? "").trim();
}
