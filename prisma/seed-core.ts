// Shared seeding logic — imported by both seed.ts (force) and
// seed-if-empty.ts (build-time guarded). No side effects on import.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  users,
  sellers,
  categories,
  products,
  reviews,
  wishlist,
  orders,
  subOrders,
  orderItems,
  settings,
} from "../src/data/seed-data";

export const SEED_COUNTS = {
  users: users.length,
  sellers: sellers.length,
  categories: categories.length,
  products: products.length,
  reviews: reviews.length,
  orders: orders.length,
};

// Allow env overrides for the primary demo credentials.
function emailFor(id: string, fallback: string): string {
  if (id === "u-buyer") return process.env.BUYER_EMAIL || fallback;
  if (id === "u-seller1") return process.env.SELLER_EMAIL || fallback;
  if (id === "u-admin") return process.env.ADMIN_EMAIL || fallback;
  return fallback;
}
function passwordFor(id: string, fallback: string): string {
  if (id === "u-buyer") return process.env.BUYER_PASSWORD || fallback;
  if (id === "u-seller1") return process.env.SELLER_PASSWORD || fallback;
  if (id === "u-admin") return process.env.ADMIN_PASSWORD || fallback;
  return fallback;
}

export async function seedAll(db: PrismaClient) {
  // Platform settings
  await db.setting.upsert({
    where: { id: "platform" },
    update: { commissionRate: settings.commissionRate, currency: settings.currency },
    create: { id: settings.id, commissionRate: settings.commissionRate, currency: settings.currency },
  });

  for (const u of users) {
    const email = emailFor(u.id, u.email);
    const passwordHash = bcrypt.hashSync(passwordFor(u.id, u.password), 10);
    const data = { email, name: u.name, role: u.role, avatarColor: u.avatarColor, passwordHash };
    await db.user.upsert({ where: { id: u.id }, update: data, create: { id: u.id, ...data } });
  }

  for (const s of sellers) {
    const data = {
      slug: s.slug, name: s.name, tagline: s.tagline, bio: s.bio, city: s.city, state: s.state,
      accent: s.accent, bannerImage: s.bannerImage, rating: s.rating, ratingCount: s.ratingCount,
      status: s.status, connectStatus: s.connectStatus, connectAccountId: s.connectAccountId,
      commissionRate: s.commissionRate, ownerId: s.ownerId, createdAt: new Date(s.createdAt),
    };
    await db.seller.upsert({ where: { id: s.id }, update: data, create: { id: s.id, ...data } });
  }

  for (const c of categories) {
    const data = { slug: c.slug, name: c.name, icon: c.icon, image: c.image, blurb: c.blurb, sort: c.sort };
    await db.category.upsert({ where: { id: c.id }, update: data, create: { id: c.id, ...data } });
  }

  for (const p of products) {
    const data = {
      slug: p.slug, title: p.title, description: p.description, price: p.price, image: p.image,
      images: p.images, stock: p.stock, rating: p.rating, reviewCount: p.reviewCount, sales: p.sales,
      status: p.status, featured: p.featured, categoryId: p.categoryId, sellerId: p.sellerId,
      createdAt: new Date(p.createdAt),
    };
    await db.product.upsert({ where: { id: p.id }, update: data, create: { id: p.id, ...data } });
  }

  for (const r of reviews) {
    const data = {
      productId: r.productId, buyerId: r.buyerId, authorName: r.authorName, rating: r.rating,
      title: r.title, body: r.body, createdAt: new Date(r.createdAt),
    };
    await db.review.upsert({ where: { id: r.id }, update: data, create: { id: r.id, ...data } });
  }

  for (const w of wishlist) {
    const data = { userId: w.userId, productId: w.productId, createdAt: new Date(w.createdAt) };
    await db.wishlistItem.upsert({ where: { id: w.id }, update: data, create: { id: w.id, ...data } });
  }

  for (const o of orders) {
    const data = {
      number: o.number, buyerId: o.buyerId, buyerName: o.buyerName, buyerEmail: o.buyerEmail,
      shipCity: o.shipCity, subtotal: o.subtotal, commissionTotal: o.commissionTotal,
      sellerNetTotal: o.sellerNetTotal, total: o.total, paymentMode: o.paymentMode,
      paymentRef: o.paymentRef, createdAt: new Date(o.createdAt),
    };
    await db.order.upsert({ where: { id: o.id }, update: data, create: { id: o.id, ...data } });
  }

  for (const s of subOrders) {
    const data = {
      orderId: s.orderId, sellerId: s.sellerId, status: s.status, subtotal: s.subtotal,
      commissionRate: s.commissionRate, commissionAmount: s.commissionAmount,
      sellerEarnings: s.sellerEarnings, transferRef: s.transferRef,
      createdAt: new Date(s.createdAt), shippedAt: s.shippedAt ? new Date(s.shippedAt) : null,
    };
    await db.subOrder.upsert({ where: { id: s.id }, update: data, create: { id: s.id, ...data } });
  }

  for (const i of orderItems) {
    const data = {
      subOrderId: i.subOrderId, productId: i.productId, title: i.title, image: i.image,
      price: i.price, quantity: i.quantity,
    };
    await db.orderItem.upsert({ where: { id: i.id }, update: data, create: { id: i.id, ...data } });
  }
}
