import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { templates, type Template } from "@/lib/db/schema";

export const DEFAULT_TEMPLATE_ID = "bold-editorial-01";

export async function ensureDefaultTemplate(): Promise<Template> {
  const existing = await db.query.templates.findFirst({
    where: eq(templates.id, DEFAULT_TEMPLATE_ID),
  });
  if (existing) return existing;

  const [t] = await db
    .insert(templates)
    .values({
      id: DEFAULT_TEMPLATE_ID,
      name: "Bold Editorial",
      industries: [
        "construction",
        "food",
        "beauty",
        "auto",
        "dental",
        "fitness",
        "legal",
        "retail",
        "service",
      ],
      style: "bold",
      active: true,
    })
    .returning();
  if (!t) throw new Error("Failed to create default template");
  return t;
}

const CATEGORY_HERO_MAP: Array<{ test: RegExp; url: string }> = [
  // Construction / real estate
  {
    test: /constru|inmobil|arquit|albañil|obra/i,
    url: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=2400&q=80",
  },
  // Food
  {
    test: /pizz|restaur|gastro|parri|caf[eé]|panad|heladr/i,
    url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=2400&q=80",
  },
  // Beauty / hair
  {
    test: /est[eé]tica|pelu|barb|spa|u[ñn]as|sal[oó]n/i,
    url: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=2400&q=80",
  },
  // Auto
  {
    test: /taller|mec[aá]nic|auto|chap|gomer/i,
    url: "https://images.unsplash.com/photo-1486006920555-c77dcf18193c?auto=format&fit=crop&w=2400&q=80",
  },
  // Dental / health
  {
    test: /dental|odont|consul|cl[ií]nic|salud/i,
    url: "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=2400&q=80",
  },
  // Fitness
  {
    test: /gim|fit|crossfit|yoga|pilates/i,
    url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2400&q=80",
  },
  // Legal / accounting
  {
    test: /abog|estud|contad|legal|jur[ií]d/i,
    url: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=2400&q=80",
  },
];

const FALLBACK_HERO =
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2400&q=80";

export function pickHeroImage(category: string | null | undefined): string {
  if (!category) return FALLBACK_HERO;
  for (const m of CATEGORY_HERO_MAP) {
    if (m.test.test(category)) return m.url;
  }
  return FALLBACK_HERO;
}

const GALLERY_BY_CATEGORY: Record<string, string[]> = {
  construction: [
    "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1517089152318-42ec560349c0?auto=format&fit=crop&w=1600&q=80",
  ],
  food: [
    "https://images.unsplash.com/photo-1542528180-a1208c5169a5?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1600&q=80",
  ],
  beauty: [
    "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=1600&q=80",
  ],
  auto: [
    "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1632823469850-1b7b1e8b7e6e?auto=format&fit=crop&w=1600&q=80",
  ],
  default: [
    "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1600&q=80",
  ],
};

export function pickGallery(category: string | null | undefined): string[] {
  if (!category) return GALLERY_BY_CATEGORY.default!;
  const c = category.toLowerCase();
  if (/constru|inmob|arquit|albañil/.test(c)) return GALLERY_BY_CATEGORY.construction!;
  if (/pizz|restaur|gastro|parri|caf[eé]|panad/.test(c)) return GALLERY_BY_CATEGORY.food!;
  if (/est[eé]tica|pelu|barb|spa|u[ñn]as/.test(c)) return GALLERY_BY_CATEGORY.beauty!;
  if (/taller|mec[aá]nic|auto|gomer/.test(c)) return GALLERY_BY_CATEGORY.auto!;
  return GALLERY_BY_CATEGORY.default!;
}
