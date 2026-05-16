/* Quick smoke test for Serper /places.
 * Run: pnpm --filter @aura/dashboard exec tsx --env-file=../../.env.local scripts/test-serper.ts "constructoras en rosario"
 */
import { searchPlacesAllPages } from "../src/lib/serper/client";

async function main() {
  const query = process.argv[2] ?? "constructoras en rosario";
  console.log(`→ Querying Serper: "${query}"`);
  const { places, calls } = await searchPlacesAllPages(query, 2);
  console.log(`✓ ${places.length} unique places in ${calls} call(s)`);
  for (const p of places.slice(0, 8)) {
    console.log(
      `  - ${p.title}${p.website ? " 🌐" : " (sin web)"} · ${p.address ?? "?"}`,
    );
  }
  const withoutWeb = places.filter((p) => !p.website).length;
  console.log(`\n  ${withoutWeb}/${places.length} no tienen web → leads premium`);
  console.log(`  Costo estimado: $${(calls * 0.0003).toFixed(4)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
