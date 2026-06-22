import { pgTable, serial, text, integer, boolean, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { productsTable } from "./products";

export const missionsTable = pgTable("missions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  description: text("description"),
  budget: numeric("budget", { precision: 10, scale: 2 }),
  status: text("status").notNull().default("active"),
  estimatedDuration: integer("estimated_duration"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const missionItemsTable = pgTable("mission_items", {
  id: serial("id").primaryKey(),
  missionId: integer("mission_id").notNull().references(() => missionsTable.id, { onDelete: "cascade" }),
  productId: integer("product_id").references(() => productsTable.id),
  name: text("name").notNull(),
  quantity: integer("quantity").notNull().default(1),
  isChecked: boolean("is_checked").notNull().default(false),
  priority: integer("priority").notNull().default(0),
});

export const insertMissionSchema = createInsertSchema(missionsTable).omit({ id: true, createdAt: true });
export const insertMissionItemSchema = createInsertSchema(missionItemsTable).omit({ id: true });

export type InsertMission = z.infer<typeof insertMissionSchema>;
export type InsertMissionItem = z.infer<typeof insertMissionItemSchema>;
export type Mission = typeof missionsTable.$inferSelect;
export type MissionItem = typeof missionItemsTable.$inferSelect;
