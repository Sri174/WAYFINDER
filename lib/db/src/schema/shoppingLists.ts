import { pgTable, serial, text, integer, boolean, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { productsTable } from "./products";

export const shoppingListsTable = pgTable("shopping_lists", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const shoppingListItemsTable = pgTable("shopping_list_items", {
  id: serial("id").primaryKey(),
  listId: integer("list_id").notNull().references(() => shoppingListsTable.id, { onDelete: "cascade" }),
  productId: integer("product_id").references(() => productsTable.id),
  name: text("name").notNull(),
  quantity: integer("quantity").notNull().default(1),
  isChecked: boolean("is_checked").notNull().default(false),
});

export const insertShoppingListSchema = createInsertSchema(shoppingListsTable).omit({ id: true, createdAt: true });
export const insertShoppingListItemSchema = createInsertSchema(shoppingListItemsTable).omit({ id: true });

export type InsertShoppingList = z.infer<typeof insertShoppingListSchema>;
export type InsertShoppingListItem = z.infer<typeof insertShoppingListItemSchema>;
export type ShoppingList = typeof shoppingListsTable.$inferSelect;
export type ShoppingListItem = typeof shoppingListItemsTable.$inferSelect;
