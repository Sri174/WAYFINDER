import { Router, type IRouter } from "express";
import { eq, ilike, and, sql } from "drizzle-orm";
import { db, productsTable, categoriesTable } from "@workspace/db";
import {
  ListProductsQueryParams,
  GetProductParams,
  CreateProductBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

const productWithCategory = async (where?: Parameters<typeof db.select>[0]) => {
  const rows = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      originalPrice: productsTable.originalPrice,
      imageUrl: productsTable.imageUrl,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      aisle: productsTable.aisle,
      section: productsTable.section,
      shelf: productsTable.shelf,
      inStock: productsTable.inStock,
      stockCount: productsTable.stockCount,
      isOnOffer: productsTable.isOnOffer,
      offerLabel: productsTable.offerLabel,
      isTrending: productsTable.isTrending,
      nutritionInfo: productsTable.nutritionInfo,
      tags: productsTable.tags,
      barcode: productsTable.barcode,
      brand: productsTable.brand,
      weight: productsTable.weight,
      calories: productsTable.calories,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id));
  return rows;
};

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { q, categoryId, aisle, inStock, limit = 50, offset = 0 } = parsed.data;

  const conditions = [];
  if (q) conditions.push(ilike(productsTable.name, `%${q}%`));
  if (categoryId != null) conditions.push(eq(productsTable.categoryId, categoryId));
  if (aisle) conditions.push(eq(productsTable.aisle, aisle));
  if (inStock != null) conditions.push(eq(productsTable.inStock, inStock));

  const rows = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      originalPrice: productsTable.originalPrice,
      imageUrl: productsTable.imageUrl,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      aisle: productsTable.aisle,
      section: productsTable.section,
      shelf: productsTable.shelf,
      inStock: productsTable.inStock,
      stockCount: productsTable.stockCount,
      isOnOffer: productsTable.isOnOffer,
      offerLabel: productsTable.offerLabel,
      isTrending: productsTable.isTrending,
      nutritionInfo: productsTable.nutritionInfo,
      tags: productsTable.tags,
      barcode: productsTable.barcode,
      brand: productsTable.brand,
      weight: productsTable.weight,
      calories: productsTable.calories,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(limit)
    .offset(offset);

  res.json(rows.map(r => ({ ...r, price: Number(r.price), originalPrice: r.originalPrice != null ? Number(r.originalPrice) : null })));
});

router.get("/products/featured", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      originalPrice: productsTable.originalPrice,
      imageUrl: productsTable.imageUrl,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      aisle: productsTable.aisle,
      section: productsTable.section,
      shelf: productsTable.shelf,
      inStock: productsTable.inStock,
      stockCount: productsTable.stockCount,
      isOnOffer: productsTable.isOnOffer,
      offerLabel: productsTable.offerLabel,
      isTrending: productsTable.isTrending,
      nutritionInfo: productsTable.nutritionInfo,
      tags: productsTable.tags,
      barcode: productsTable.barcode,
      brand: productsTable.brand,
      weight: productsTable.weight,
      calories: productsTable.calories,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.isOnOffer, true))
    .limit(12);
  res.json(rows.map(r => ({ ...r, price: Number(r.price), originalPrice: r.originalPrice != null ? Number(r.originalPrice) : null })));
});

router.get("/products/trending", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      originalPrice: productsTable.originalPrice,
      imageUrl: productsTable.imageUrl,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      aisle: productsTable.aisle,
      section: productsTable.section,
      shelf: productsTable.shelf,
      inStock: productsTable.inStock,
      stockCount: productsTable.stockCount,
      isOnOffer: productsTable.isOnOffer,
      offerLabel: productsTable.offerLabel,
      isTrending: productsTable.isTrending,
      nutritionInfo: productsTable.nutritionInfo,
      tags: productsTable.tags,
      barcode: productsTable.barcode,
      brand: productsTable.brand,
      weight: productsTable.weight,
      calories: productsTable.calories,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.isTrending, true))
    .limit(12);
  res.json(rows.map(r => ({ ...r, price: Number(r.price), originalPrice: r.originalPrice != null ? Number(r.originalPrice) : null })));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetProductParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      originalPrice: productsTable.originalPrice,
      imageUrl: productsTable.imageUrl,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      aisle: productsTable.aisle,
      section: productsTable.section,
      shelf: productsTable.shelf,
      inStock: productsTable.inStock,
      stockCount: productsTable.stockCount,
      isOnOffer: productsTable.isOnOffer,
      offerLabel: productsTable.offerLabel,
      isTrending: productsTable.isTrending,
      nutritionInfo: productsTable.nutritionInfo,
      tags: productsTable.tags,
      barcode: productsTable.barcode,
      brand: productsTable.brand,
      weight: productsTable.weight,
      calories: productsTable.calories,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json({ ...row, price: Number(row.price), originalPrice: row.originalPrice != null ? Number(row.originalPrice) : null });
});

router.post("/products", async (req, res): Promise<void> => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [product] = await db.insert(productsTable).values({
    ...parsed.data,
    price: String(parsed.data.price),
    originalPrice: parsed.data.originalPrice != null ? String(parsed.data.originalPrice) : null,
  }).returning();
  res.status(201).json({ ...product, price: Number(product.price), originalPrice: product.originalPrice != null ? Number(product.originalPrice) : null });
});

export default router;
