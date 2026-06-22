import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import categoriesRouter from "./categories";
import cartRouter from "./cart";
import shoppingListsRouter from "./shoppingLists";
import missionsRouter from "./missions";
import storeRouter from "./store";
import insightsRouter from "./insights";
import geminiRouter from "./gemini";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(categoriesRouter);
router.use(cartRouter);
router.use(shoppingListsRouter);
router.use(missionsRouter);
router.use(storeRouter);
router.use(insightsRouter);
router.use(geminiRouter);

export default router;
