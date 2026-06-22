import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, shoppingListsTable, shoppingListItemsTable, productsTable } from "@workspace/db";
import {
  CreateShoppingListBody,
  GetShoppingListParams,
  DeleteShoppingListParams,
  AddShoppingListItemParams,
  AddShoppingListItemBody,
  UpdateShoppingListItemParams,
  UpdateShoppingListItemBody,
  DeleteShoppingListItemParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/shopping-lists", async (_req, res): Promise<void> => {
  const lists = await db.select().from(shoppingListsTable).orderBy(shoppingListsTable.createdAt);
  const result = await Promise.all(lists.map(async (list) => {
    const items = await db.select().from(shoppingListItemsTable).where(eq(shoppingListItemsTable.listId, list.id));
    const estimatedTotal = await Promise.all(
      items.filter(i => i.productId != null).map(async (i) => {
        const [p] = await db.select().from(productsTable).where(eq(productsTable.id, i.productId!));
        return p ? Number(p.price) * i.quantity : 0;
      })
    ).then(prices => prices.reduce((s, p) => s + p, 0));
    return {
      id: list.id,
      name: list.name,
      itemCount: items.length,
      checkedCount: items.filter(i => i.isChecked).length,
      estimatedTotal,
      createdAt: list.createdAt,
    };
  }));
  res.json(result);
});

router.post("/shopping-lists", async (req, res): Promise<void> => {
  const parsed = CreateShoppingListBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [list] = await db.insert(shoppingListsTable).values(parsed.data).returning();
  res.status(201).json({ id: list.id, name: list.name, itemCount: 0, checkedCount: 0, estimatedTotal: 0, createdAt: list.createdAt });
});

router.get("/shopping-lists/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetShoppingListParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [list] = await db.select().from(shoppingListsTable).where(eq(shoppingListsTable.id, params.data.id));
  if (!list) {
    res.status(404).json({ error: "Shopping list not found" });
    return;
  }
  const rawItems = await db.select().from(shoppingListItemsTable).where(eq(shoppingListItemsTable.listId, list.id));
  const items = await Promise.all(rawItems.map(async (item) => {
    let price: number | null = null;
    let aisle: string | null = null;
    if (item.productId) {
      const [p] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
      if (p) { price = Number(p.price); aisle = p.aisle; }
    }
    return { ...item, price, aisle };
  }));
  const estimatedTotal = items.reduce((s, i) => s + (i.price ?? 0) * i.quantity, 0);
  res.json({ id: list.id, name: list.name, items, estimatedTotal, createdAt: list.createdAt });
});

router.delete("/shopping-lists/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteShoppingListParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(shoppingListsTable).where(eq(shoppingListsTable.id, params.data.id));
  res.sendStatus(204);
});

router.post("/shopping-lists/:id/items", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = AddShoppingListItemParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = AddShoppingListItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(shoppingListItemsTable).values({
    listId: params.data.id,
    name: parsed.data.name,
    quantity: parsed.data.quantity,
    productId: parsed.data.productId ?? null,
  }).returning();
  res.status(201).json({ ...item, price: null, aisle: null });
});

router.patch("/shopping-lists/:id/items/:itemId", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const rawItemId = Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId;
  const params = UpdateShoppingListItemParams.safeParse({ id: parseInt(rawId, 10), itemId: parseInt(rawItemId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateShoppingListItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, unknown> = {};
  if (parsed.data.isChecked != null) updateData.isChecked = parsed.data.isChecked;
  if (parsed.data.quantity != null) updateData.quantity = parsed.data.quantity;

  const [item] = await db
    .update(shoppingListItemsTable)
    .set(updateData)
    .where(eq(shoppingListItemsTable.id, params.data.itemId))
    .returning();
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }
  res.json({ ...item, price: null, aisle: null });
});

router.delete("/shopping-lists/:id/items/:itemId", async (req, res): Promise<void> => {
  const rawItemId = Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId;
  const params = DeleteShoppingListItemParams.safeParse({ id: parseInt(req.params.id as string, 10), itemId: parseInt(rawItemId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(shoppingListItemsTable).where(eq(shoppingListItemsTable.id, params.data.itemId));
  res.sendStatus(204);
});

export default router;
