import * as cheerio from "cheerio";

export type EnrichmentResult = {
  emails: string[];
  instagram: string | null;
  facebook: string | null;
  whatsapp: string | null;
};

const EMAIL_RE =
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const BLOCKED_EMAIL_DOMAINS = [
  "sentry.io",
  "wixpress.com",
  "example.com",
  "domain.com",
];

export async function enrichFromUrl(url: string): Promise<EnrichmentResult> {
  const u = ensureScheme(url);

  const res = await fetch(u, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; AuraBot/0.1; +https://aura.lat)",
      Accept: "text/html,application/xhtml+xml",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(10_000),
  });
  const html = await res.text();
  const $ = cheerio.load(html);

  // emails from mailto + raw text
  const emails = new Set<string>();
  $("a[href^='mailto:']").each((_, el) => {
    const href = $(el).attr("href") ?? "";
    const m = href.replace(/^mailto:/i, "").split("?")[0];
    if (m && EMAIL_RE.test(m)) emails.add(m.toLowerCase());
  });
  const bodyText = $("body").text();
  const rawMatches = bodyText.match(EMAIL_RE) ?? [];
  for (const m of rawMatches) {
    const lower = m.toLowerCase();
    if (BLOCKED_EMAIL_DOMAINS.some((d) => lower.endsWith(`@${d}`))) continue;
    emails.add(lower);
  }

  // socials
  let instagram: string | null = null;
  let facebook: string | null = null;
  let whatsapp: string | null = null;
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href") ?? "";
    if (!instagram && /instagram\.com\/[^/?#]+/i.test(href)) {
      const m = href.match(/instagram\.com\/([^/?#]+)/i);
      if (m && m[1] && !["p", "explore", "reel"].includes(m[1])) {
        instagram = `https://instagram.com/${m[1]}`;
      }
    }
    if (!facebook && /facebook\.com\/[^/?#]+/i.test(href)) {
      const m = href.match(/facebook\.com\/([^/?#]+)/i);
      if (m && m[1] && m[1] !== "sharer") {
        facebook = `https://facebook.com/${m[1]}`;
      }
    }
    if (!whatsapp) {
      const m = href.match(/(?:wa\.me|api\.whatsapp\.com)\/(?:send\?phone=)?([0-9+]+)/i);
      if (m) whatsapp = m[1] ?? null;
    }
  });

  return {
    emails: [...emails].slice(0, 5),
    instagram,
    facebook,
    whatsapp,
  };
}

function ensureScheme(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  return `https://${url}`;
}
