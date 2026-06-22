import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, cartItemsTable, productsTable } from "@workspace/db";
import {
  AddCartItemBody,
  UpdateCartItemParams,
  UpdateCartItemBody,
  RemoveCartItemParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/cart", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: cartItemsTable.id,
      productId: cartItemsTable.productId,
      productName: productsTable.name,
      productImage: productsTable.imageUrl,
      price: productsTable.price,
      quantity: cartItemsTable.quantity,
      aisle: productsTable.aisle,
      isChecked: cartItemsTable.isChecked,
      originalPrice: productsTable.originalPrice,
    })
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id));

  const items = rows.map(r => ({
    ...r,
    price: Number(r.price),
    originalPrice: r.originalPrice != null ? Number(r.originalPrice) : null,
  }));

  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const savings = items.reduce((s, i) => {
    if (i.originalPrice && i.originalPrice > i.price) {
      return s + (i.originalPrice - i.price) * i.quantity;
    }
    return s;
  }, 0);

  res.json({ items, totalItems, totalPrice, budget: null, savings });
});

router.post("/cart/items", async (req, res): Promise<void> => {
  const parsed = AddCartItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.productId, parsed.data.productId));

  let item;
  if (existing.length > 0) {
    [item] = await db
      .update(cartItemsTable)
      .set({ quantity: existing[0].quantity + parsed.data.quantity })
      .where(eq(cartItemsTable.id, existing[0].id))
      .returning();
  } else {
    [item] = await db
      .insert(cartItemsTable)
      .values(parsed.data)
      .returning();
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
  res.status(201).json({
    id: item.id,
    productId: item.productId,
    productName: product.name,
    productImage: product.imageUrl,
    price: Number(product.price),
    quantity: item.quantity,
    aisle: product.aisle,
    isChecked: item.isChecked,
  });
});

router.patch("/cart/items/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateCartItemParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateCartItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.quantity != null) updateData.quantity = parsed.data.quantity;
  if (parsed.data.isChecked != null) updateData.isChecked = parsed.data.isChecked;

  const [item] = await db
    .update(cartItemsTable)
    .set(updateData)
    .where(eq(cartItemsTable.id, params.data.id))
    .returning();

  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
  res.json({
    id: item.id,
    productId: item.productId,
    productName: product.name,
    productImage: product.imageUrl,
    price: Number(product.price),
    quantity: item.quantity,
    aisle: product.aisle,
    isChecked: item.isChecked,
  });
});

router.delete("/cart/items/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = RemoveCartItemParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, params.data.id));
  res.sendStatus(204);
});

router.delete("/cart/clear", async (_req, res): Promise<void> => {
  await db.delete(cartItemsTable);
  res.sendStatus(204);
});

export default router;
