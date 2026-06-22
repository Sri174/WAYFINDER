import { Router, type IRouter } from "express";
import { eq, inArray } from "drizzle-orm";
import { db, storeSectionsTable, productsTable, categoriesTable } from "@workspace/db";
import { GetNavigationRouteBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/store/sections", async (_req, res): Promise<void> => {
  const sections = await db.select().from(storeSectionsTable).orderBy(storeSectionsTable.aisle);
  // Count products per aisle
  const allProducts = await db.select({ aisle: productsTable.aisle }).from(productsTable);
  const aisleCounts: Record<string, number> = {};
  for (const p of allProducts) {
    aisleCounts[p.aisle] = (aisleCounts[p.aisle] ?? 0) + 1;
  }
  res.json(sections.map(s => ({
    ...s,
    x: Number(s.x),
    y: Number(s.y),
    width: Number(s.width),
    height: Number(s.height),
    productCount: aisleCounts[s.aisle] ?? 0,
  })));
});

router.post("/store/navigate", async (req, res): Promise<void> => {
  const parsed = GetNavigationRouteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { productIds } = parsed.data;
  if (productIds.length === 0) {
    res.json({ stops: [], totalAisles: 0, estimatedMinutes: 0 });
    return;
  }

  const products = await db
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
    .where(inArray(productsTable.id, productIds));

  // Group by aisle
  const aisleMap = new Map<string, typeof products>();
  for (const p of products) {
    if (!aisleMap.has(p.aisle)) aisleMap.set(p.aisle, []);
    aisleMap.get(p.aisle)!.push(p);
  }

  const sections = await db.select().from(storeSectionsTable);
  const sectionMap = new Map(sections.map(s => [s.aisle, s]));

  const stops = Array.from(aisleMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([aisle, aisleProducts], idx) => ({
      aisle,
      aisleName: sectionMap.get(aisle)?.name ?? aisle,
      products: aisleProducts.map(p => ({ ...p, price: Number(p.price), originalPrice: p.originalPrice != null ? Number(p.originalPrice) : null })),
      order: idx + 1,
    }));

  res.json({
    stops,
    totalAisles: stops.length,
    estimatedMinutes: Math.max(5, stops.length * 3),
  });
});

export default router;
