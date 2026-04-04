import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, cartItemsTable, productsTable, categoriesTable } from "@workspace/db";
import {
  AddToCartBody,
  UpdateCartItemParams,
  UpdateCartItemBody,
  RemoveCartItemParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getCartItemWithProduct(id: number) {
  const [item] = await db
    .select({
      id: cartItemsTable.id,
      sessionId: cartItemsTable.sessionId,
      productId: cartItemsTable.productId,
      quantity: cartItemsTable.quantity,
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
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(cartItemsTable.id, id));
  return item;
}

router.get("/cart", async (req, res): Promise<void> => {
  const sessionId = req.query.sessionId as string;
  if (!sessionId) {
    res.json([]);
    return;
  }

  const items = await db
    .select({
      id: cartItemsTable.id,
      sessionId: cartItemsTable.sessionId,
      productId: cartItemsTable.productId,
      quantity: cartItemsTable.quantity,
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
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(cartItemsTable.sessionId, sessionId));

  res.json(items.map(item => ({
    ...item,
    product: item.product
      ? { ...item.product, createdAt: item.product.createdAt?.toISOString() ?? "", categoryName: item.product.categoryName ?? null }
      : null,
  })));
});

router.post("/cart", async (req, res): Promise<void> => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { productId, quantity, sessionId } = parsed.data;

  const [existing] = await db
    .select()
    .from(cartItemsTable)
    .where(and(eq(cartItemsTable.sessionId, sessionId), eq(cartItemsTable.productId, productId)));

  let cartItemId: number;
  if (existing) {
    const [updated] = await db
      .update(cartItemsTable)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(cartItemsTable.id, existing.id))
      .returning();
    cartItemId = updated.id;
  } else {
    const [inserted] = await db
      .insert(cartItemsTable)
      .values({ sessionId, productId, quantity })
      .returning();
    cartItemId = inserted.id;
  }

  const item = await getCartItemWithProduct(cartItemId);
  res.status(201).json({
    ...item,
    product: item!.product
      ? { ...item!.product, createdAt: item!.product.createdAt?.toISOString() ?? "", categoryName: item!.product.categoryName ?? null }
      : null,
  });
});

router.patch("/cart/:id", async (req, res): Promise<void> => {
  const params = UpdateCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateCartItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(cartItemsTable)
    .set({ quantity: parsed.data.quantity })
    .where(eq(cartItemsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  const item = await getCartItemWithProduct(updated.id);
  res.json({
    ...item,
    product: item!.product
      ? { ...item!.product, createdAt: item!.product.createdAt?.toISOString() ?? "", categoryName: item!.product.categoryName ?? null }
      : null,
  });
});

router.delete("/cart/:id", async (req, res): Promise<void> => {
  const params = RemoveCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db
    .delete(cartItemsTable)
    .where(eq(cartItemsTable.id, params.data.id))
    .returning();

  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  res.sendStatus(204);
});

router.delete("/cart", async (req, res): Promise<void> => {
  const sessionId = req.query.sessionId as string;
  if (sessionId) {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));
  }
  res.sendStatus(204);
});

export default router;
