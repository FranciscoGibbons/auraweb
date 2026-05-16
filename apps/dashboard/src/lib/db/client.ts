import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __aura_db__: ReturnType<typeof createDb> | undefined;
}

function createDb() {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) {
    throw new Error("TURSO_DATABASE_URL is not set");
  }
  const client = createClient({
    url,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
  return drizzle(client, { schema, casing: "snake_case" });
}

export const db = globalThis.__aura_db__ ?? createDb();
if (process.env.NODE_ENV !== "production") {
  globalThis.__aura_db__ = db;
}

export { schema };
export type Db = typeof db;
