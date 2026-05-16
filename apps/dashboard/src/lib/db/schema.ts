import { relations, sql } from "drizzle-orm";
import {
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
  index,
} from "drizzle-orm/sqlite-core";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());

const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`);

// ─── Scrape jobs ───────────────────────────────────────────────────────
// One row per text search ("constructoras en rosario").
export const scrapeJobs = sqliteTable("scrape_jobs", {
  id: id(),
  query: text("query").notNull(),
  status: text("status", {
    enum: ["pending", "running", "done", "failed"],
  })
    .notNull()
    .default("pending"),
  totalResults: integer("total_results").notNull().default(0),
  serperCalls: integer("serper_calls").notNull().default(0),
  costUsd: real("cost_usd").notNull().default(0),
  errorMessage: text("error_message"),
  createdAt: createdAt(),
  finishedAt: integer("finished_at", { mode: "timestamp_ms" }),
});

// ─── Leads ──────────────────────────────────────────────────────────────
export const leads = sqliteTable(
  "leads",
  {
    id: id(),
    scrapeJobId: text("scrape_job_id").references(() => scrapeJobs.id, {
      onDelete: "set null",
    }),

    // identity (from Serper /places)
    placeId: text("place_id").notNull(),
    name: text("name").notNull(),
    address: text("address"),
    lat: real("lat"),
    lng: real("lng"),

    // contact
    phone: text("phone"),
    website: text("website"),
    email: text("email"),
    instagram: text("instagram"),
    facebook: text("facebook"),
    ownerName: text("owner_name"),

    // metadata
    rating: real("rating"),
    ratingCount: integer("rating_count"),
    categories: text("categories", { mode: "json" }).$type<string[]>(),
    primaryCategory: text("primary_category"),

    // audit
    hasWebsite: integer("has_website", { mode: "boolean" })
      .notNull()
      .default(false),
    websiteAuditScore: integer("website_audit_score"),
    websiteAuditReason: text("website_audit_reason"),
    websiteScreenshotKey: text("website_screenshot_key"),
    auditedAt: integer("audited_at", { mode: "timestamp_ms" }),
    enrichedAt: integer("enriched_at", { mode: "timestamp_ms" }),

    // pipeline
    status: text("status", {
      enum: [
        "new",
        "enriched",
        "audited",
        "generated",
        "contacted",
        "won",
        "lost",
      ],
    })
      .notNull()
      .default("new"),
    pinned: integer("pinned", { mode: "boolean" }).notNull().default(false),
    notes: text("notes"),

    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("uq_leads_place").on(t.placeId),
    index("idx_leads_status").on(t.status),
    index("idx_leads_job").on(t.scrapeJobId),
  ],
);

// ─── Generated sites ───────────────────────────────────────────────────
export const sites = sqliteTable(
  "sites",
  {
    id: id(),
    leadId: text("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    templateId: text("template_id")
      .notNull()
      .references(() => templates.id),
    slug: text("slug").notNull().unique(),
    dataJson: text("data_json", { mode: "json" }).notNull(),
    r2Prefix: text("r2_prefix").notNull(),
    publicUrl: text("public_url").notNull(),
    screenshotKey: text("screenshot_key"),
    status: text("status", {
      enum: ["building", "ready", "failed"],
    })
      .notNull()
      .default("building"),
    buildLog: text("build_log"),
    generatedAt: createdAt(),
    lastBuildAt: integer("last_build_at", { mode: "timestamp_ms" }),
  },
  (t) => [
    uniqueIndex("uq_sites_lead").on(t.leadId),
    index("idx_sites_status").on(t.status),
  ],
);

// ─── Photos extracted/generated per lead ───────────────────────────────
export const photos = sqliteTable(
  "photos",
  {
    id: id(),
    leadId: text("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    source: text("source", {
      enum: ["gmaps", "scraped", "ai", "stock"],
    }).notNull(),
    r2Key: text("r2_key").notNull(),
    width: integer("width"),
    height: integer("height"),
    hash: text("hash"),
    attribution: text("attribution"),
    createdAt: createdAt(),
  },
  (t) => [index("idx_photos_lead").on(t.leadId)],
);

// ─── Outreach messages ─────────────────────────────────────────────────
export const outreach = sqliteTable(
  "outreach",
  {
    id: id(),
    leadId: text("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    channel: text("channel", {
      enum: ["wa", "email", "ig"],
    }).notNull(),
    message: text("message").notNull(),
    generatedAt: createdAt(),
    sentAt: integer("sent_at", { mode: "timestamp_ms" }),
    responseNotes: text("response_notes"),
  },
  (t) => [index("idx_outreach_lead").on(t.leadId)],
);

// ─── Template registry ─────────────────────────────────────────────────
export const templates = sqliteTable("templates", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  industries: text("industries", { mode: "json" }).$type<string[]>().notNull(),
  style: text("style", {
    enum: ["bold", "warm", "minimal"],
  }).notNull(),
  thumbnailKey: text("thumbnail_key"),
  slotsSchema: text("slots_schema", { mode: "json" }),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  createdAt: createdAt(),
});

// ─── Relations ─────────────────────────────────────────────────────────
export const leadsRelations = relations(leads, ({ one, many }) => ({
  scrapeJob: one(scrapeJobs, {
    fields: [leads.scrapeJobId],
    references: [scrapeJobs.id],
  }),
  site: one(sites, { fields: [leads.id], references: [sites.leadId] }),
  photos: many(photos),
  outreach: many(outreach),
}));

export const sitesRelations = relations(sites, ({ one }) => ({
  lead: one(leads, { fields: [sites.leadId], references: [leads.id] }),
  template: one(templates, {
    fields: [sites.templateId],
    references: [templates.id],
  }),
}));

export const photosRelations = relations(photos, ({ one }) => ({
  lead: one(leads, { fields: [photos.leadId], references: [leads.id] }),
}));

export const outreachRelations = relations(outreach, ({ one }) => ({
  lead: one(leads, { fields: [outreach.leadId], references: [leads.id] }),
}));

export const scrapeJobsRelations = relations(scrapeJobs, ({ many }) => ({
  leads: many(leads),
}));

// Type helpers
export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;
export type ScrapeJob = typeof scrapeJobs.$inferSelect;
export type Site = typeof sites.$inferSelect;
export type Photo = typeof photos.$inferSelect;
export type Outreach = typeof outreach.$inferSelect;
export type Template = typeof templates.$inferSelect;
