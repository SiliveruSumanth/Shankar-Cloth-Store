import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, wishlistItemsTable, productsTable, categoriesTable } from "@workspace/db";
import {
  AddToWishlistBody,
  RemoveFromWishlistParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/wishlist", async (req, res): Promise<void> => {
  const sessionId = req.query.sessionId as string;
  if (!sessionId) {
    res.json([]);
    return;
  }

  const items = await db
    .select({
      id: wishlistItemsTable.id,
      sessionId: wishlistItemsTable.sessionId,
      productId: wishlistItemsTable.productId,
      product: {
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
      },
    })
    .from(wishlistItemsTable)
    .leftJoin(productsTable, eq(wishlistItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(wishlistItemsTable.sessionId, sessionId));

  res.json(items.map(item => ({
    ...item,
    product: item.product
      ? { ...item.product, createdAt: item.product.createdAt?.toISOString() ?? "", categoryName: item.product.categoryName ?? null }
      : null,
  })));
});

router.post("/wishlist", async (req, res): Promise<void> => {
  const parsed = AddToWishlistBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { productId, sessionId } = parsed.data;

  const [existing] = await db
    .select()
    .from(wishlistItemsTable)
    .where(and(eq(wishlistItemsTable.sessionId, sessionId), eq(wishlistItemsTable.productId, productId)));

  if (existing) {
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
      .where(eq(productsTable.id, productId));

    res.status(201).json({
      ...existing,
      product: product ? { ...product, createdAt: product.createdAt?.toISOString() ?? "", categoryName: product.categoryName ?? null } : null,
    });
    return;
  }

  const [inserted] = await db.insert(wishlistItemsTable).values({ sessionId, productId }).returning();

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
    .where(eq(productsTable.id, productId));

  res.status(201).json({
    ...inserted,
    product: product ? { ...product, createdAt: product.createdAt?.toISOString() ?? "", categoryName: product.categoryName ?? null } : null,
  });
});

router.delete("/wishlist/:productId", async (req, res): Promise<void> => {
  const params = RemoveFromWishlistParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const sessionId = req.query.sessionId as string;

  await db
    .delete(wishlistItemsTable)
    .where(
      sessionId
        ? and(eq(wishlistItemsTable.productId, params.data.productId), eq(wishlistItemsTable.sessionId, sessionId))
        : eq(wishlistItemsTable.productId, params.data.productId)
    );

  res.sendStatus(204);
});

export default router;
