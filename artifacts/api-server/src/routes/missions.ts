import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, missionsTable, missionItemsTable, productsTable } from "@workspace/db";
import {
  CreateMissionBody,
  GetMissionParams,
  DeleteMissionParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const MISSION_TEMPLATES: Record<string, string[]> = {
  weekly_grocery: ["Whole Milk", "Bread", "Eggs", "Butter", "Rice", "Pasta", "Chicken", "Vegetables", "Fruits", "Yogurt"],
  party: ["Chips", "Soft Drinks", "Juice", "Cake", "Ice Cream", "Cookies", "Paper Plates", "Napkins"],
  weight_loss: ["Oats", "Greek Yogurt", "Spinach", "Broccoli", "Chicken Breast", "Brown Rice", "Almonds", "Green Tea"],
  bodybuilding: ["Chicken Breast", "Eggs", "Protein Powder", "Oats", "Brown Rice", "Tuna", "Broccoli", "Sweet Potato"],
  festival: ["Sweets", "Dry Fruits", "Nuts", "Festive Snacks", "Juice", "Flowers", "Incense"],
  baby_care: ["Baby Formula", "Diapers", "Baby Wipes", "Baby Food", "Baby Shampoo", "Baby Lotion"],
  family: ["Cereals", "Milk", "Juice", "Bread", "Fruits", "Vegetables", "Snacks", "Pasta"],
};

router.get("/missions", async (_req, res): Promise<void> => {
  const missions = await db.select().from(missionsTable).orderBy(missionsTable.createdAt);
  const result = await Promise.all(missions.map(async (m) => {
    const items = await db.select().from(missionItemsTable).where(eq(missionItemsTable.missionId, m.id));
    const estimatedTotal = items.reduce((s, i) => s + (0) * i.quantity, 0);
    return {
      id: m.id,
      name: m.name,
      type: m.type,
      description: m.description,
      budget: m.budget != null ? Number(m.budget) : null,
      status: m.status,
      itemCount: items.length,
      estimatedTotal,
      estimatedDuration: m.estimatedDuration,
      createdAt: m.createdAt,
    };
  }));
  res.json(result);
});

router.post("/missions", async (req, res): Promise<void> => {
  const parsed = CreateMissionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [mission] = await db.insert(missionsTable).values({
    name: parsed.data.name,
    type: parsed.data.type,
    description: parsed.data.description ?? null,
    budget: parsed.data.budget != null ? String(parsed.data.budget) : null,
    estimatedDuration: 30,
  }).returning();

  // Auto-populate items from template
  const templateItems = MISSION_TEMPLATES[parsed.data.type] ?? [];
  if (templateItems.length > 0) {
    await db.insert(missionItemsTable).values(
      templateItems.map((name, idx) => ({
        missionId: mission.id,
        name,
        quantity: 1,
        priority: idx,
      }))
    );
  }

  res.status(201).json({
    id: mission.id,
    name: mission.name,
    type: mission.type,
    description: mission.description,
    budget: mission.budget != null ? Number(mission.budget) : null,
    status: mission.status,
    itemCount: templateItems.length,
    estimatedTotal: 0,
    estimatedDuration: mission.estimatedDuration,
    createdAt: mission.createdAt,
  });
});

router.get("/missions/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetMissionParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [mission] = await db.select().from(missionsTable).where(eq(missionsTable.id, params.data.id));
  if (!mission) {
    res.status(404).json({ error: "Mission not found" });
    return;
  }
  const rawItems = await db.select().from(missionItemsTable).where(eq(missionItemsTable.missionId, mission.id)).orderBy(missionItemsTable.priority);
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
  res.json({
    id: mission.id,
    name: mission.name,
    type: mission.type,
    description: mission.description,
    budget: mission.budget != null ? Number(mission.budget) : null,
    status: mission.status,
    items,
    estimatedTotal,
    estimatedDuration: mission.estimatedDuration,
    createdAt: mission.createdAt,
  });
});

router.delete("/missions/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteMissionParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(missionsTable).where(eq(missionsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
