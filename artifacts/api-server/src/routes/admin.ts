import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, ordersTable, orderItemsTable, productsTable, categoriesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/admin/dashboard", async (_req, res): Promise<void> => {
  const [totalProductsResult] = await db.select({ count: sql<number>`count(*)` }).from(productsTable);
  const [totalOrdersResult] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable);
  const [revenueResult] = await db.select({ total: sql<number>`sum(total_amount)` }).from(ordersTable);
  const [pendingResult] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(eq(ordersTable.status, "pending"));

  const recentOrdersRaw = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(5);
  const recentOrders = await Promise.all(
    recentOrdersRaw.map(async (order) => {
      const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
      return { ...order, createdAt: order.createdAt.toISOString(), items };
    })
  );

  const topCategories = await db
    .select({
      categoryName: categoriesTable.name,
      count: sql<number>`count(${productsTable.id})`,
    })
    .from(categoriesTable)
    .leftJoin(productsTable, eq(categoriesTable.id, productsTable.categoryId))
    .groupBy(categoriesTable.name)
    .orderBy(desc(sql`count(${productsTable.id})`))
    .limit(5);

  res.json({
    totalProducts: Number(totalProductsResult.count),
    totalOrders: Number(totalOrdersResult.count),
    totalRevenue: Number(revenueResult.total ?? 0),
    pendingOrders: Number(pendingResult.count),
    recentOrders,
    topCategories: topCategories.map(tc => ({
      categoryName: tc.categoryName ?? "Uncategorized",
      count: Number(tc.count),
    })),
  });
});

export default router;
