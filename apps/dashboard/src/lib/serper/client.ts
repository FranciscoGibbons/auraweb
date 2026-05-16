/**
 * Minimal Serper.dev /places client.
 *
 * Serper accepts a free-text `q` (e.g. "constructoras en rosario") and
 * optionally `ll=@lat,lng,zoomZ` to anchor the search. We rely on the
 * raw query so the user can type natural language including the location.
 */
const ENDPOINT = "https://google.serper.dev/places";

export type SerperPlace = {
  position?: number;
  title: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  rating?: number;
  ratingCount?: number;
  category?: string;
  categories?: string[];
  phoneNumber?: string;
  website?: string;
  cid?: string;
  placeId?: string;
  fid?: string;
  thumbnailUrl?: string;
};

export type SerperPlacesResponse = {
  searchParameters: { q: string; gl?: string; hl?: string; page?: number };
  places?: SerperPlace[];
  credits?: number;
};

export type SerperOptions = {
  page?: number;
  gl?: string; // country code, defaults to "ar"
  hl?: string; // ui language, defaults to "es"
  signal?: AbortSignal;
};

export async function searchPlaces(
  query: string,
  opts: SerperOptions = {},
): Promise<SerperPlacesResponse> {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) throw new Error("SERPER_API_KEY is not set");

  const body = {
    q: query,
    gl: opts.gl ?? "ar",
    hl: opts.hl ?? "es",
    page: opts.page ?? 1,
  };

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: opts.signal,
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Serper ${res.status}: ${text || res.statusText}`);
  }
  return (await res.json()) as SerperPlacesResponse;
}

/**
 * Pull as many pages as Google returns, up to `maxPages`.
 * Stops when a page returns 0 places or duplicate-only results.
 */
export async function searchPlacesAllPages(
  query: string,
  maxPages = 5,
  opts: Omit<SerperOptions, "page"> = {},
): Promise<{ places: SerperPlace[]; calls: number }> {
  const seen = new Set<string>();
  const all: SerperPlace[] = [];
  let calls = 0;

  for (let page = 1; page <= maxPages; page++) {
    const data = await searchPlaces(query, { ...opts, page });
    calls++;
    const batch = data.places ?? [];
    if (batch.length === 0) break;

    let added = 0;
    for (const p of batch) {
      const key = p.placeId ?? p.cid ?? p.fid ?? `${p.title}|${p.address}`;
      if (seen.has(key)) continue;
      seen.add(key);
      all.push(p);
      added++;
    }
    if (added === 0) break; // no new results, stop paginating
  }

  return { places: all, calls };
}
