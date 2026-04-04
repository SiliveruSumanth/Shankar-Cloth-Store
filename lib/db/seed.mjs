import { Pool } from "pg";
import crypto from "crypto";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function seed() {
  const client = await pool.connect();
  try {
    // Admin user
    const pwHash = crypto.createHash("sha256").update("admin123").digest("hex");
    await client.query(
      `INSERT INTO users (name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING`,
      ["Admin", "admin@srishankar.com", "+919876543210", pwHash, "admin"]
    );
    console.log("Admin user created");

    // Categories
    const cats = [
      { name: "Men", slug: "men", imageUrl: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800" },
      { name: "Women", slug: "women", imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800" },
      { name: "Kids", slug: "kids", imageUrl: "https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=800" },
    ];
    for (const cat of cats) {
      await client.query(
        `INSERT INTO categories (name, slug, image_url)
         VALUES ($1, $2, $3) ON CONFLICT (slug) DO NOTHING`,
        [cat.name, cat.slug, cat.imageUrl]
      );
    }
    console.log("Categories created");

    const { rows: catRows } = await client.query("SELECT id, slug FROM categories");
    const catMap = Object.fromEntries(catRows.map((r) => [r.slug, r.id]));
    console.log("Category IDs:", catMap);

    // Banners
    const banners = [
      { title: "Festive Season Sale", subtitle: "Up to 50% off on traditional Indian wear!", imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1600", linkUrl: "/products", sortOrder: 1, active: true },
      { title: "New Arrivals – Men's Kurtas", subtitle: "Fresh collection for every occasion", imageUrl: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=1600", linkUrl: "/category/men", sortOrder: 2, active: true },
      { title: "Kids' Special Collection", subtitle: "Adorable outfits for little ones", imageUrl: "https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=1600", linkUrl: "/category/kids", sortOrder: 3, active: true },
    ];
    for (const b of banners) {
      await client.query(
        `INSERT INTO banners (title, subtitle, image_url, link_url, sort_order, active)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [b.title, b.subtitle, b.imageUrl, b.linkUrl, b.sortOrder, b.active]
      );
    }
    console.log("Banners created");

    // Products
    const products = [
      { name: "Classic White Kurta", description: "Premium cotton kurta perfect for everyday and festive wear. Comfortable and stylish with modern cut.", price: 799, discountPercent: 20, categorySlug: "men", imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600", stock: 50, featured: true },
      { name: "Silk Sherwani Set", description: "Elegant silk sherwani for weddings and special occasions. Royal finish with gold embroidery detail.", price: 4999, discountPercent: 15, categorySlug: "men", imageUrl: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600", stock: 20, featured: true },
      { name: "Cotton Dhoti Kurta", description: "Traditional dhoti kurta set in premium cotton. Ideal for pujas, functions and festive occasions.", price: 1299, discountPercent: null, categorySlug: "men", imageUrl: "https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=600", stock: 35, featured: false },
      { name: "Bandhgala Jacket", description: "Sleek Nehru collar bandhgala jacket in fine polyester blend. Perfect for parties and formal events.", price: 2499, discountPercent: 25, categorySlug: "men", imageUrl: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600", stock: 15, featured: true },
      { name: "Linen Kurta Pyjama", description: "Breathable linen kurta pyjama set. Light and airy for summer and casual wear.", price: 1099, discountPercent: 10, categorySlug: "men", imageUrl: "https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?w=600", stock: 40, featured: false },
      { name: "Banarasi Silk Saree", description: "Pure Banarasi silk saree with zari border. A timeless classic for all celebrations and ceremonies.", price: 5999, discountPercent: 10, categorySlug: "women", imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600", stock: 25, featured: true },
      { name: "Anarkali Suit Set", description: "Floor-length Anarkali with dupatta. Embroidered neckline and beautiful flared silhouette.", price: 2799, discountPercent: 20, categorySlug: "women", imageUrl: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600", stock: 30, featured: true },
      { name: "Cotton Kurti", description: "Casual printed cotton kurti. Perfect for daily wear, office and casual outings.", price: 599, discountPercent: null, categorySlug: "women", imageUrl: "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?w=600", stock: 60, featured: false },
      { name: "Festive Lehenga Set", description: "Festive lehenga with matching choli and dupatta. Perfect for weddings, sangeet and receptions.", price: 7999, discountPercent: 15, categorySlug: "women", imageUrl: "https://images.unsplash.com/photo-1519238358818-2a6a15e2c28e?w=600", stock: 12, featured: true },
      { name: "Chiffon Salwar Kameez", description: "Light chiffon salwar kameez with floral print. Comfortable and elegant for any occasion.", price: 1499, discountPercent: 30, categorySlug: "women", imageUrl: "https://images.unsplash.com/photo-1617791160505-6f00504e3519?w=600", stock: 45, featured: false },
      { name: "Boys Kurta Pyjama", description: "Adorable kurta pyjama for boys. Soft cotton and easy to wear for festivals and family functions.", price: 699, discountPercent: null, categorySlug: "kids", imageUrl: "https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=600", stock: 40, featured: true },
      { name: "Girls Lehenga", description: "Beautiful embroidered lehenga for girls. Perfect for Diwali, Navratri and weddings.", price: 1299, discountPercent: 20, categorySlug: "kids", imageUrl: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600", stock: 25, featured: true },
      { name: "Kids Casual Dress", description: "Comfortable printed dress for everyday play. Easy to wash and maintain. Great for school wear.", price: 449, discountPercent: null, categorySlug: "kids", imageUrl: "https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=600", stock: 50, featured: false },
      { name: "Baby Boy Ethnic Set", description: "Cute ethnic set for toddlers. Soft on skin with easy access. Perfect for naming ceremonies.", price: 549, discountPercent: 10, categorySlug: "kids", imageUrl: "https://images.unsplash.com/photo-1522771930-78848d9293e8?w=600", stock: 35, featured: false },
    ];

    for (const p of products) {
      const catId = catMap[p.categorySlug];
      if (!catId) { console.log("No category for", p.categorySlug); continue; }
      const rating = (3.5 + Math.random() * 1.5).toFixed(1);
      const reviewCount = Math.floor(Math.random() * 100) + 5;
      await client.query(
        `INSERT INTO products (name, description, price, discount_percent, category_id, image_url, images, stock, featured, rating, review_count)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [p.name, p.description, p.price, p.discountPercent, catId, p.imageUrl, [p.imageUrl], p.stock, p.featured, rating, reviewCount]
      );
    }
    console.log("Products created");

    const { rows: summary } = await client.query(
      "SELECT (SELECT COUNT(*) FROM users) as users, (SELECT COUNT(*) FROM categories) as categories, (SELECT COUNT(*) FROM products) as products, (SELECT COUNT(*) FROM banners) as banners"
    );
    console.log("DB Summary:", summary[0]);
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(console.error);
