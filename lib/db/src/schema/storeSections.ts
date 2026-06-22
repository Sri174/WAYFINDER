import { pgTable, serial, text, integer, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const storeSectionsTable = pgTable("store_sections", {
  id: serial("id").primaryKey(),
  aisle: text("aisle").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  x: numeric("x", { precision: 10, scale: 2 }).notNull(),
  y: numeric("y", { precision: 10, scale: 2 }).notNull(),
  width: numeric("width", { precision: 10, scale: 2 }).notNull(),
  height: numeric("height", { precision: 10, scale: 2 }).notNull(),
  color: text("color"),
});

export const insertStoreSectionSchema = createInsertSchema(storeSectionsTable).omit({ id: true });
export type InsertStoreSection = z.infer<typeof insertStoreSectionSchema>;
export type StoreSection = typeof storeSectionsTable.$inferSelect;
