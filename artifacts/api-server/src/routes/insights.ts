import { Router, type IRouter } from "express";
import { eq, sql, count } from "drizzle-orm";
import { db, productsTable, categoriesTable, storeSectionsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/insights/summary", async (_req, res): Promise<void> => {
  const [productStats] = await db
    .select({
      totalProducts: sql<number>`count(*)::int`,
      inStockProducts: sql<number>`sum(case when ${productsTable.inStock} then 1 else 0 end)::int`,
      productsOnOffer: sql<number>`sum(case when ${productsTable.isOnOffer} then 1 else 0 end)::int`,
      avgProductPrice: sql<number>`avg(${productsTable.price}::numeric)`,
    })
    .from(productsTable);

  const [catStats] = await db.select({ totalCategories: sql<number>`count(*)::int` }).from(categoriesTable);
  const [sectionStats] = await db.select({ totalAisles: sql<number>`count(*)::int` }).from(storeSectionsTable);

  res.json({
    totalProducts: productStats.totalProducts ?? 0,
    inStockProducts: productStats.inStockProducts ?? 0,
    totalCategories: catStats.totalCategories ?? 0,
    productsOnOffer: productStats.productsOnOffer ?? 0,
    avgProductPrice: Number(productStats.avgProductPrice ?? 0).toFixed(2),
    totalAisles: sectionStats.totalAisles ?? 0,
    activeShoppers: Math.floor(Math.random() * 40) + 10,
  });
});

router.get("/insights/popular-aisles", async (_req, res): Promise<void> => {
  const sections = await db.select().from(storeSectionsTable).limit(8);
  const allProducts = await db.select({ aisle: productsTable.aisle }).from(productsTable);
  const aisleCounts: Record<string, number> = {};
  for (const p of allProducts) {
    aisleCounts[p.aisle] = (aisleCounts[p.aisle] ?? 0) + 1;
  }

  const result = sections.map((s) => ({
    aisle: s.aisle,
    aisleName: s.name,
    visitCount: Math.floor(Math.random() * 200) + 50,
    productCount: aisleCounts[s.aisle] ?? 0,
    avgDwellSeconds: Math.floor(Math.random() * 120) + 30,
  })).sort((a, b) => b.visitCount - a.visitCount);

  res.json(result);
});

export default router;
