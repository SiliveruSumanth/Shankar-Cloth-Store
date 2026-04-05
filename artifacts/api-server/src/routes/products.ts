import { Router, type IRouter } from "express";
import { eq, and, gte, lte, ilike, inArray, sql } from "drizzle-orm";
import { db, productsTable, categoriesTable } from "@workspace/db";
import {
  ListProductsQueryParams,
  CreateProductBody,
  UpdateProductBody,
  GetProductParams,
  UpdateProductParams,
  DeleteProductParams,
} from "@workspace/api-zod";
import { requireAdmin } from "../middleware/require-admin";

const router: IRouter = Router();

async function getProductWithCategory(id: number) {
  const [product] = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      discountPercent: productsTable.discountPercent,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      imageUrl: productsTable.imageUrl,
      images: productsTable.images,
      stock: productsTable.stock,
      featured: productsTable.featured,
      rating: productsTable.rating,
      reviewCount: productsTable.reviewCount,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, id));
  return product;
}

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { category, search, minPrice, maxPrice, featured } = parsed.data;

  const conditions = [];
  if (category) {
    const [cat] = await db.select().from(categoriesTable).where(ilike(categoriesTable.slug, category));
    if (cat) {
      // Include this category and all its subcategories
      const subcats = await db.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.parentId, cat.id));
      const allIds = [cat.id, ...subcats.map(s => s.id)];
      conditions.push(allIds.length === 1 ? eq(productsTable.categoryId, allIds[0]) : inArray(productsTable.categoryId, allIds));
    }
  }
  if (search) {
    conditions.push(ilike(productsTable.name, `%${search}%`));
  }
  if (minPrice != null) {
    conditions.push(gte(productsTable.price, minPrice));
  }
  if (maxPrice != null) {
    conditions.push(lte(productsTable.price, maxPrice));
  }
  if (featured != null) {
    conditions.push(eq(productsTable.featured, featured));
  }

  const products = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      discountPercent: productsTable.discountPercent,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      imageUrl: productsTable.imageUrl,
      images: productsTable.images,
      stock: productsTable.stock,
      featured: productsTable.featured,
      rating: productsTable.rating,
      reviewCount: productsTable.reviewCount,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  res.json(products.map(p => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
    categoryName: p.categoryName ?? null,
  })));
});

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      description: productsTable.description,
      price: productsTable.price,
      discountPercent: productsTable.discountPercent,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      imageUrl: productsTable.imageUrl,
      images: productsTable.images,
      stock: productsTable.stock,
      featured: productsTable.featured,
      rating: productsTable.rating,
      reviewCount: productsTable.reviewCount,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.featured, true))
    .limit(8);

  res.json(products.map(p => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
    categoryName: p.categoryName ?? null,
  })));
});

router.get("/products/stats", async (_req, res): Promise<void> => {
  const [totalResult] = await db.select({ count: sql<number>`count(*)` }).from(productsTable);
  const [inStockResult] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(sql`${productsTable.stock} > 0`);
  const [featuredResult] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(eq(productsTable.featured, true));

  const byCat = await db
    .select({
      categoryName: categoriesTable.name,
      count: sql<number>`count(*)`,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .groupBy(categoriesTable.name);

  const total = Number(totalResult.count);
  const inStock = Number(inStockResult.count);

  res.json({
    total,
    inStock,
    outOfStock: total - inStock,
    featured: Number(featuredResult.count),
    byCategory: byCat.map(b => ({ categoryName: b.categoryName ?? "Uncategorized", count: Number(b.count) })),
  });
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const params = GetProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const product = await getProductWithCategory(params.data.id);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json({ ...product, createdAt: product.createdAt.toISOString(), categoryName: product.categoryName ?? null });
});

router.post("/products", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [product] = await db.insert(productsTable).values({
    ...parsed.data,
    images: parsed.data.images ?? [],
    featured: parsed.data.featured ?? false,
    discountPercent: parsed.data.discountPercent ?? null,
  }).returning();

  const full = await getProductWithCategory(product.id);
  res.status(201).json({ ...full!, createdAt: full!.createdAt.toISOString(), categoryName: full!.categoryName ?? null });
});

router.patch("/products/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [product] = await db
    .update(productsTable)
    .set(parsed.data)
    .where(eq(productsTable.id, params.data.id))
    .returning();

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const full = await getProductWithCategory(product.id);
  res.json({ ...full!, createdAt: full!.createdAt.toISOString(), categoryName: full!.categoryName ?? null });
});

router.delete("/products/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [product] = await db
    .delete(productsTable)
    .where(eq(productsTable.id, params.data.id))
    .returning();

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
