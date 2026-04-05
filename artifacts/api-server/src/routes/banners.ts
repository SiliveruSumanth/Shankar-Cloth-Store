import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, bannersTable } from "@workspace/db";
import {
  CreateBannerBody,
  UpdateBannerParams,
  UpdateBannerBody,
  DeleteBannerParams,
} from "@workspace/api-zod";
import { requireAdmin } from "../middleware/require-admin";

const router: IRouter = Router();

router.get("/banners", async (_req, res): Promise<void> => {
  const banners = await db.select().from(bannersTable).where(eq(bannersTable.active, true)).orderBy(asc(bannersTable.sortOrder));
  res.json(banners.map(b => ({ ...b, subtitle: b.subtitle ?? null, linkUrl: b.linkUrl ?? null })));
});

// Admin: get ALL banners including inactive
router.get("/admin/banners", requireAdmin, async (_req, res): Promise<void> => {
  const banners = await db.select().from(bannersTable).orderBy(asc(bannersTable.sortOrder));
  res.json(banners.map(b => ({ ...b, subtitle: b.subtitle ?? null, linkUrl: b.linkUrl ?? null })));
});

router.post("/banners", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateBannerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [banner] = await db.insert(bannersTable).values({
    ...parsed.data,
    active: parsed.data.active ?? true,
    sortOrder: parsed.data.sortOrder ?? 0,
    subtitle: parsed.data.subtitle ?? null,
    linkUrl: parsed.data.linkUrl ?? null,
  }).returning();

  res.status(201).json({ ...banner, subtitle: banner.subtitle ?? null, linkUrl: banner.linkUrl ?? null });
});

router.patch("/banners/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateBannerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateBannerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [banner] = await db
    .update(bannersTable)
    .set(parsed.data)
    .where(eq(bannersTable.id, params.data.id))
    .returning();

  if (!banner) {
    res.status(404).json({ error: "Banner not found" });
    return;
  }

  res.json({ ...banner, subtitle: banner.subtitle ?? null, linkUrl: banner.linkUrl ?? null });
});

router.delete("/banners/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteBannerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [banner] = await db.delete(bannersTable).where(eq(bannersTable.id, params.data.id)).returning();
  if (!banner) {
    res.status(404).json({ error: "Banner not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
