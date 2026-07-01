import "server-only";
import { prisma, hasDatabase } from "./prisma";
import * as seed from "@/data/seed-data";
import { slugify } from "./utils";
import { settlePayment, createConnectAccount, stripeMode } from "./stripe";
import type {
  Category,
  Order,
  OrderItem,
  OrderView,
  Product,
  ProductDetailView,
  ProductStatus,
  ProductView,
  Review,
  Seller,
  SellerStatus,
  SubOrder,
  SubOrderStatus,
  SubOrderView,
  User,
} from "./types";

// ============================================================
// In-memory fallback (used when DATABASE_URL is unset). Cloned from
// the bundled seed so demo mutations don't corrupt the source, and
// cached on globalThis so it survives dev HMR / warm serverless.
// ============================================================
function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

function createMem() {
  return {
    users: clone(seed.users),
    sellers: clone(seed.sellers),
    categories: clone(seed.categories),
    products: clone(seed.products),
    reviews: clone(seed.reviews),
    wishlist: clone(seed.wishlist),
    orders: clone(seed.orders),
    subOrders: clone(seed.subOrders),
    orderItems: clone(seed.orderItems),
    settings: clone(seed.settings),
  };
}

const globalForMem = globalThis as unknown as {
  __vendraMem?: ReturnType<typeof createMem>;
  __vendraSeq?: number;
};
const mem = globalForMem.__vendraMem ?? (globalForMem.__vendraMem = createMem());

/** Monotonic id/number source that avoids Math.random for determinism. */
function seq(): number {
  globalForMem.__vendraSeq = (globalForMem.__vendraSeq ?? 0) + 1;
  return globalForMem.__vendraSeq;
}
function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${seq()}`;
}

function toNum(v: unknown): number {
  if (v === null || v === undefined) return 0;
  return typeof v === "number" ? v : Number(v);
}
function iso(d: Date | string | null | undefined): string | null {
  if (!d) return null;
  return typeof d === "string" ? d : d.toISOString();
}

// ============================================================
// Auth
// ============================================================
export async function getUserForAuth(
  email: string
): Promise<(User & { passwordHash?: string }) | null> {
  if (hasDatabase) {
    const u = await prisma.user.findUnique({ where: { email } });
    if (!u) return null;
    return {
      id: u.id, email: u.email, name: u.name, role: u.role,
      avatarColor: u.avatarColor, password: "", passwordHash: u.passwordHash,
    };
  }
  return mem.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function getUserById(id: string): Promise<User | null> {
  if (hasDatabase) {
    const u = await prisma.user.findUnique({ where: { id } });
    return u ? { ...u, password: "" } : null;
  }
  return mem.users.find((u) => u.id === id) ?? null;
}

// ============================================================
// Settings / commission
// ============================================================
export async function getCommissionRate(): Promise<number> {
  if (hasDatabase) {
    const s = await prisma.setting.findUnique({ where: { id: "platform" } });
    return s ? toNum(s.commissionRate) : seed.DEFAULT_COMMISSION_RATE;
  }
  return mem.settings.commissionRate;
}

export async function setCommissionRate(rate: number): Promise<void> {
  const clamped = Math.max(0, Math.min(0.5, rate));
  if (hasDatabase) {
    await prisma.setting.upsert({
      where: { id: "platform" },
      update: { commissionRate: clamped },
      create: { id: "platform", commissionRate: clamped },
    });
    return;
  }
  mem.settings.commissionRate = clamped;
}

/** Effective rate for a seller (per-seller override falls back to platform). */
function effectiveRate(seller: Pick<Seller, "commissionRate">, platform: number): number {
  return seller.commissionRate ?? platform;
}

// ============================================================
// Categories
// ============================================================
export async function getCategories(): Promise<Category[]> {
  if (hasDatabase) {
    return prisma.category.findMany({ orderBy: { sort: "asc" } });
  }
  return clone(mem.categories).sort((a, b) => a.sort - b.sort);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  if (hasDatabase) return prisma.category.findUnique({ where: { slug } });
  return mem.categories.find((c) => c.slug === slug) ?? null;
}

export async function getCategoriesWithCounts(): Promise<(Category & { productCount: number })[]> {
  const [cats, prods] = await Promise.all([getCategories(), allActiveProducts()]);
  return cats.map((c) => ({ ...c, productCount: prods.filter((p) => p.categoryId === c.id).length }));
}

// ============================================================
// Sellers
// ============================================================
export async function getSellers(status?: SellerStatus): Promise<Seller[]> {
  if (hasDatabase) {
    const rows = await prisma.seller.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: "asc" },
    });
    return rows.map(mapSeller);
  }
  let list = clone(mem.sellers);
  if (status) list = list.filter((s) => s.status === status);
  return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

function mapSeller(s: any): Seller {
  return {
    ...s,
    rating: toNum(s.rating),
    commissionRate: s.commissionRate === null || s.commissionRate === undefined ? null : toNum(s.commissionRate),
    createdAt: iso(s.createdAt)!,
  };
}

export async function getSellerBySlug(slug: string): Promise<Seller | null> {
  if (hasDatabase) {
    const s = await prisma.seller.findUnique({ where: { slug } });
    return s ? mapSeller(s) : null;
  }
  return mem.sellers.find((s) => s.slug === slug) ?? null;
}

export async function getSellerById(id: string): Promise<Seller | null> {
  if (hasDatabase) {
    const s = await prisma.seller.findUnique({ where: { id } });
    return s ? mapSeller(s) : null;
  }
  return mem.sellers.find((s) => s.id === id) ?? null;
}

export async function getSellerByOwner(userId: string): Promise<Seller | null> {
  if (hasDatabase) {
    const s = await prisma.seller.findFirst({ where: { ownerId: userId } });
    return s ? mapSeller(s) : null;
  }
  return mem.sellers.find((s) => s.ownerId === userId) ?? null;
}

// ============================================================
// Products
// ============================================================
function mapProduct(p: any): Product {
  return {
    ...p,
    price: toNum(p.price),
    rating: toNum(p.rating),
    createdAt: iso(p.createdAt)!,
  };
}

function assembleView(p: Product, cats: Category[], sels: Seller[]): ProductView {
  return {
    ...p,
    category: cats.find((c) => c.id === p.categoryId)!,
    seller: sels.find((s) => s.id === p.sellerId)!,
  };
}

/** Every ACTIVE product from APPROVED sellers, as views (storefront scope). */
async function allActiveProducts(): Promise<ProductView[]> {
  const [cats, sels] = await Promise.all([getCategories(), getSellers()]);
  const approved = new Set(sels.filter((s) => s.status === "APPROVED").map((s) => s.id));
  let products: Product[];
  if (hasDatabase) {
    const rows = await prisma.product.findMany({ where: { status: "ACTIVE" } });
    products = rows.map(mapProduct);
  } else {
    products = clone(mem.products).filter((p) => p.status === "ACTIVE");
  }
  return products
    .filter((p) => approved.has(p.sellerId))
    .map((p) => assembleView(p, cats, sels));
}

export interface ProductQuery {
  category?: string; // slug
  seller?: string; // slug
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort?: "featured" | "newest" | "price-asc" | "price-desc" | "rating" | "popular";
  limit?: number;
}

export async function getProducts(query: ProductQuery = {}): Promise<ProductView[]> {
  let list = await allActiveProducts();

  if (query.category) list = list.filter((p) => p.category.slug === query.category);
  if (query.seller) list = list.filter((p) => p.seller.slug === query.seller);
  if (query.minPrice !== undefined) list = list.filter((p) => p.price >= query.minPrice!);
  if (query.maxPrice !== undefined) list = list.filter((p) => p.price <= query.maxPrice!);
  if (query.minRating !== undefined) list = list.filter((p) => p.rating >= query.minRating!);
  if (query.q) {
    const q = query.q.toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.seller.name.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q)
    );
  }

  switch (query.sort) {
    case "price-asc": list.sort((a, b) => a.price - b.price); break;
    case "price-desc": list.sort((a, b) => b.price - a.price); break;
    case "rating": list.sort((a, b) => b.rating - a.rating); break;
    case "popular": list.sort((a, b) => b.sales - a.sales); break;
    case "newest": list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); break;
    default: // featured
      list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.sales - a.sales);
  }

  if (query.limit) list = list.slice(0, query.limit);
  return list;
}

export async function getFeaturedProducts(limit = 8): Promise<ProductView[]> {
  const list = await getProducts({ sort: "featured" });
  return list.filter((p) => p.featured).slice(0, limit);
}

export async function getProductBySlug(slug: string): Promise<ProductDetailView | null> {
  const [cats, sels] = await Promise.all([getCategories(), getSellers()]);
  let p: Product | null = null;
  let productReviews: Review[] = [];
  if (hasDatabase) {
    const row = await prisma.product.findUnique({ where: { slug }, include: { reviews: true } });
    if (row) {
      p = mapProduct(row);
      productReviews = row.reviews
        .map((r) => ({ ...r, createdAt: iso(r.createdAt)! }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  } else {
    p = mem.products.find((x) => x.slug === slug) ?? null;
    if (p) {
      productReviews = mem.reviews
        .filter((r) => r.productId === p!.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  }
  if (!p) return null;
  return { ...assembleView(p, cats, sels), reviews: productReviews };
}

export async function getRelatedProducts(product: ProductView, limit = 4): Promise<ProductView[]> {
  const list = await allActiveProducts();
  return list
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
    .sort((a, b) => b.sales - a.sales)
    .slice(0, limit);
}

// ---- Seller-facing product management (all statuses for the owner) ----
export async function getSellerProducts(sellerId: string): Promise<ProductView[]> {
  const [cats, sels] = await Promise.all([getCategories(), getSellers()]);
  let products: Product[];
  if (hasDatabase) {
    const rows = await prisma.product.findMany({ where: { sellerId }, orderBy: { createdAt: "desc" } });
    products = rows.map(mapProduct);
  } else {
    products = clone(mem.products).filter((p) => p.sellerId === sellerId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  return products.map((p) => assembleView(p, cats, sels));
}

async function uniqueSlug(base: string): Promise<string> {
  let slug = slugify(base) || "product";
  const exists = async (s: string) => {
    if (hasDatabase) return !!(await prisma.product.findUnique({ where: { slug: s } }));
    return mem.products.some((p) => p.slug === s);
  };
  let candidate = slug;
  let n = 2;
  while (await exists(candidate)) {
    candidate = `${slug}-${n++}`;
  }
  return candidate;
}

export interface ProductInput {
  title: string;
  description: string;
  price: number;
  stock: number;
  categoryId: string;
  image: string;
  status: ProductStatus;
}

export async function createProduct(sellerId: string, input: ProductInput): Promise<string> {
  const slug = await uniqueSlug(input.title);
  const image = input.image?.trim() || "";
  if (hasDatabase) {
    const created = await prisma.product.create({
      data: {
        slug, title: input.title, description: input.description, price: input.price,
        image, images: image ? [image] : [], stock: input.stock, categoryId: input.categoryId,
        sellerId, status: input.status, rating: 0, reviewCount: 0, sales: 0, featured: false,
      },
    });
    return created.id;
  }
  const id = uid("prod");
  mem.products.unshift({
    id, slug, title: input.title, description: input.description, price: input.price,
    image, images: image ? [image] : [], stock: input.stock, rating: 0, reviewCount: 0,
    sales: 0, status: input.status, featured: false, categoryId: input.categoryId,
    sellerId, createdAt: new Date().toISOString(),
  });
  return id;
}

export async function updateProduct(id: string, sellerId: string, input: Partial<ProductInput>): Promise<void> {
  if (hasDatabase) {
    const p = await prisma.product.findUnique({ where: { id } });
    if (!p || p.sellerId !== sellerId) return;
    const data: any = { ...input };
    if (input.image) data.images = [input.image];
    await prisma.product.update({ where: { id }, data });
    return;
  }
  const p = mem.products.find((x) => x.id === id);
  if (!p || p.sellerId !== sellerId) return;
  Object.assign(p, input);
  if (input.image) p.images = [input.image];
}

export async function deleteProduct(id: string, sellerId: string): Promise<void> {
  if (hasDatabase) {
    const p = await prisma.product.findUnique({ where: { id } });
    if (!p || p.sellerId !== sellerId) return;
    await prisma.product.delete({ where: { id } });
    return;
  }
  const i = mem.products.findIndex((x) => x.id === id && x.sellerId === sellerId);
  if (i >= 0) mem.products.splice(i, 1);
}

// ============================================================
// Wishlist
// ============================================================
export async function getWishlistProducts(userId: string): Promise<ProductView[]> {
  const [cats, sels] = await Promise.all([getCategories(), getSellers()]);
  let ids: string[];
  if (hasDatabase) {
    const rows = await prisma.wishlistItem.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
    ids = rows.map((r) => r.productId);
    const prods = await prisma.product.findMany({ where: { id: { in: ids } } });
    const byId = Object.fromEntries(prods.map((p) => [p.id, mapProduct(p)]));
    return ids.map((id) => byId[id]).filter(Boolean).map((p) => assembleView(p, cats, sels));
  }
  ids = clone(mem.wishlist).filter((w) => w.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((w) => w.productId);
  return ids.map((id) => mem.products.find((p) => p.id === id)).filter(Boolean).map((p) => assembleView(p as Product, cats, sels));
}

export async function getWishlistIds(userId: string): Promise<string[]> {
  if (hasDatabase) {
    const rows = await prisma.wishlistItem.findMany({ where: { userId } });
    return rows.map((r) => r.productId);
  }
  return mem.wishlist.filter((w) => w.userId === userId).map((w) => w.productId);
}

/** Toggle a product in the wishlist; returns true if now saved. */
export async function toggleWishlist(userId: string, productId: string): Promise<boolean> {
  if (hasDatabase) {
    const existing = await prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId, productId } },
    });
    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      return false;
    }
    await prisma.wishlistItem.create({ data: { userId, productId } });
    return true;
  }
  const i = mem.wishlist.findIndex((w) => w.userId === userId && w.productId === productId);
  if (i >= 0) {
    mem.wishlist.splice(i, 1);
    return false;
  }
  mem.wishlist.push({ id: uid("w"), userId, productId, createdAt: new Date().toISOString() });
  return true;
}

// ============================================================
// Orders — the split checkout
// ============================================================
function money(n: number): number {
  return Math.round(n * 100) / 100;
}

export interface CheckoutLine {
  productId: string;
  quantity: number;
}
export interface CheckoutInput {
  buyerId: string | null;
  buyerName: string;
  buyerEmail: string;
  shipCity: string;
  lines: CheckoutLine[];
}
export interface CheckoutResult {
  orderNumber: string;
  paymentMode: string;
}

/**
 * Create an order from a multi-seller cart:
 *  1. Re-price every line from authoritative product data.
 *  2. Group lines by seller into sub-orders.
 *  3. Apply the platform (or per-seller) commission per sub-order.
 *  4. Settle via Stripe Connect (real when keyed, mock otherwise) —
 *     one destination charge per seller, commission as application fee.
 */
export async function createOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const [sellers, platformRate] = await Promise.all([getSellers(), getCommissionRate()]);
  const sellerById = Object.fromEntries(sellers.map((s) => [s.id, s]));

  // Resolve products.
  let productsById: Record<string, Product> = {};
  if (hasDatabase) {
    const rows = await prisma.product.findMany({ where: { id: { in: input.lines.map((l) => l.productId) } } });
    productsById = Object.fromEntries(rows.map((p) => [p.id, mapProduct(p)]));
  } else {
    productsById = Object.fromEntries(
      mem.products.filter((p) => input.lines.some((l) => l.productId === p.id)).map((p) => [p.id, p])
    );
  }

  // Group by seller.
  interface Group { sellerId: string; items: { product: Product; quantity: number }[]; subtotal: number }
  const groups: Record<string, Group> = {};
  for (const l of input.lines) {
    const p = productsById[l.productId];
    if (!p || l.quantity <= 0) continue;
    const g = (groups[p.sellerId] ??= { sellerId: p.sellerId, items: [], subtotal: 0 });
    g.items.push({ product: p, quantity: l.quantity });
    g.subtotal = money(g.subtotal + p.price * l.quantity);
  }
  const groupList = Object.values(groups);
  if (groupList.length === 0) throw new Error("Your cart is empty.");

  // Compute split + commission.
  const charges = groupList.map((g) => {
    const seller = sellerById[g.sellerId];
    const rate = effectiveRate(seller, platformRate);
    const commission = money(g.subtotal * rate);
    const net = money(g.subtotal - commission);
    return { group: g, seller, rate, commission, net };
  });

  const subtotal = money(charges.reduce((s, c) => s + c.group.subtotal, 0));
  const commissionTotal = money(charges.reduce((s, c) => s + c.commission, 0));
  const sellerNetTotal = money(charges.reduce((s, c) => s + c.net, 0));

  // Settle payment (real Stripe Connect when configured; mock otherwise).
  const settlement = await settlePayment({
    orderNumber: "pending",
    charges: charges.map((c) => ({
      sellerId: c.seller.id,
      connectAccountId: c.seller.connectAccountId,
      amount: c.group.subtotal,
      commission: c.commission,
      net: c.net,
    })),
  });
  const transferBySeller = Object.fromEntries(settlement.transfers.map((t) => [t.sellerId, t.transferRef]));

  const now = new Date();

  if (hasDatabase) {
    const last = await prisma.order.findFirst({ orderBy: { createdAt: "desc" } });
    const number = nextOrderNumber(last?.number);
    const order = await prisma.order.create({
      data: {
        number, buyerId: input.buyerId, buyerName: input.buyerName, buyerEmail: input.buyerEmail,
        shipCity: input.shipCity, subtotal, commissionTotal, sellerNetTotal, total: subtotal,
        paymentMode: settlement.mode, paymentRef: settlement.paymentRef,
        subOrders: {
          create: charges.map((c) => ({
            sellerId: c.seller.id, status: "PLACED", subtotal: c.group.subtotal,
            commissionRate: c.rate, commissionAmount: c.commission, sellerEarnings: c.net,
            transferRef: transferBySeller[c.seller.id] ?? "",
            items: {
              create: c.group.items.map((it) => ({
                productId: it.product.id, title: it.product.title, image: it.product.image,
                price: it.product.price, quantity: it.quantity,
              })),
            },
          })),
        },
      },
    });
    // decrement stock + bump sales
    for (const c of charges) {
      for (const it of c.group.items) {
        await prisma.product.update({
          where: { id: it.product.id },
          data: { stock: { decrement: it.quantity }, sales: { increment: it.quantity } },
        });
      }
    }
    return { orderNumber: order.number, paymentMode: settlement.mode };
  }

  // ---- in-memory branch ----
  const number = nextOrderNumber(mem.orders[0]?.number);
  const orderId = uid("o");
  mem.orders.unshift({
    id: orderId, number, buyerId: input.buyerId, buyerName: input.buyerName, buyerEmail: input.buyerEmail,
    shipCity: input.shipCity, subtotal, commissionTotal, sellerNetTotal, total: subtotal,
    paymentMode: settlement.mode, paymentRef: settlement.paymentRef, createdAt: now.toISOString(),
  });
  charges.forEach((c, ci) => {
    const subId = `${orderId}-s${ci + 1}`;
    mem.subOrders.unshift({
      id: subId, orderId, sellerId: c.seller.id, status: "PLACED", subtotal: c.group.subtotal,
      commissionRate: c.rate, commissionAmount: c.commission, sellerEarnings: c.net,
      transferRef: transferBySeller[c.seller.id] ?? "", createdAt: now.toISOString(), shippedAt: null,
    });
    c.group.items.forEach((it, ii) => {
      mem.orderItems.push({
        id: `${subId}-i${ii + 1}`, subOrderId: subId, productId: it.product.id,
        title: it.product.title, image: it.product.image, price: it.product.price, quantity: it.quantity,
      });
      const prod = mem.products.find((p) => p.id === it.product.id);
      if (prod) { prod.stock = Math.max(0, prod.stock - it.quantity); prod.sales += it.quantity; }
    });
  });
  return { orderNumber: number, paymentMode: settlement.mode };
}

function nextOrderNumber(last?: string): string {
  const n = last ? parseInt(last.replace(/\D/g, ""), 10) : 1042;
  return `VN-${(Number.isFinite(n) ? n : 1042) + 1}`;
}

// ---- order views ----
function assembleSub(s: SubOrder, sels: Seller[]): SubOrderView {
  return {
    ...s,
    seller: sels.find((x) => x.id === s.sellerId)!,
    items: mem.orderItems.filter((i) => i.subOrderId === s.id),
  };
}

function mapDbOrder(o: any, sels: Seller[]): OrderView {
  return {
    id: o.id, number: o.number, buyerId: o.buyerId, buyerName: o.buyerName, buyerEmail: o.buyerEmail,
    shipCity: o.shipCity, subtotal: toNum(o.subtotal), commissionTotal: toNum(o.commissionTotal),
    sellerNetTotal: toNum(o.sellerNetTotal), total: toNum(o.total), paymentMode: o.paymentMode,
    paymentRef: o.paymentRef, createdAt: iso(o.createdAt)!,
    subOrders: o.subOrders.map((s: any) => ({
      id: s.id, orderId: s.orderId, sellerId: s.sellerId, status: s.status,
      subtotal: toNum(s.subtotal), commissionRate: toNum(s.commissionRate),
      commissionAmount: toNum(s.commissionAmount), sellerEarnings: toNum(s.sellerEarnings),
      transferRef: s.transferRef, createdAt: iso(s.createdAt)!, shippedAt: iso(s.shippedAt),
      seller: sels.find((x) => x.id === s.sellerId)!,
      items: s.items.map((i: any) => ({
        id: i.id, subOrderId: i.subOrderId, productId: i.productId, title: i.title,
        image: i.image, price: toNum(i.price), quantity: i.quantity,
      })),
    })),
  };
}

const dbOrderInclude = { subOrders: { include: { items: true } } } as const;

export async function getOrderByNumber(number: string): Promise<OrderView | null> {
  const sels = await getSellers();
  if (hasDatabase) {
    const o = await prisma.order.findUnique({ where: { number }, include: dbOrderInclude });
    return o ? mapDbOrder(o, sels) : null;
  }
  const o = mem.orders.find((x) => x.number === number);
  if (!o) return null;
  const subs = mem.subOrders.filter((s) => s.orderId === o.id).map((s) => assembleSub(s, sels));
  return { ...o, subOrders: subs };
}

export async function getOrdersForBuyer(buyerId: string): Promise<OrderView[]> {
  const sels = await getSellers();
  if (hasDatabase) {
    const rows = await prisma.order.findMany({ where: { buyerId }, include: dbOrderInclude, orderBy: { createdAt: "desc" } });
    return rows.map((o) => mapDbOrder(o, sels));
  }
  return clone(mem.orders)
    .filter((o) => o.buyerId === buyerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((o) => ({ ...o, subOrders: mem.subOrders.filter((s) => s.orderId === o.id).map((s) => assembleSub(s, sels)) }));
}

export async function getAllOrders(): Promise<OrderView[]> {
  const sels = await getSellers();
  if (hasDatabase) {
    const rows = await prisma.order.findMany({ include: dbOrderInclude, orderBy: { createdAt: "desc" } });
    return rows.map((o) => mapDbOrder(o, sels));
  }
  return clone(mem.orders)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((o) => ({ ...o, subOrders: mem.subOrders.filter((s) => s.orderId === o.id).map((s) => assembleSub(s, sels)) }));
}

// ---- seller order queue ----
export interface SellerSubOrder extends SubOrderView {
  orderNumber: string;
  buyerName: string;
  shipCity: string;
  orderCreatedAt: string;
}

export async function getSubOrdersForSeller(sellerId: string): Promise<SellerSubOrder[]> {
  const sels = await getSellers();
  if (hasDatabase) {
    const rows = await prisma.subOrder.findMany({
      where: { sellerId },
      include: { items: true, order: true },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((s) => ({
      id: s.id, orderId: s.orderId, sellerId: s.sellerId, status: s.status,
      subtotal: toNum(s.subtotal), commissionRate: toNum(s.commissionRate),
      commissionAmount: toNum(s.commissionAmount), sellerEarnings: toNum(s.sellerEarnings),
      transferRef: s.transferRef, createdAt: iso(s.createdAt)!, shippedAt: iso(s.shippedAt),
      seller: sels.find((x) => x.id === sellerId)!,
      items: s.items.map((i) => ({
        id: i.id, subOrderId: i.subOrderId, productId: i.productId, title: i.title,
        image: i.image, price: toNum(i.price), quantity: i.quantity,
      })),
      orderNumber: s.order.number, buyerName: s.order.buyerName, shipCity: s.order.shipCity,
      orderCreatedAt: iso(s.order.createdAt)!,
    }));
  }
  return clone(mem.subOrders)
    .filter((s) => s.sellerId === sellerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((s) => {
      const order = mem.orders.find((o) => o.id === s.orderId)!;
      return {
        ...assembleSub(s, sels),
        orderNumber: order.number, buyerName: order.buyerName, shipCity: order.shipCity,
        orderCreatedAt: order.createdAt,
      };
    });
}

const NEXT_STATUS: Record<SubOrderStatus, SubOrderStatus | null> = {
  PLACED: "FULFILLED",
  FULFILLED: "SHIPPED",
  SHIPPED: "DELIVERED",
  DELIVERED: null,
  CANCELLED: null,
};

/** Advance a seller's sub-order to the next fulfillment stage. */
export async function advanceSubOrder(subOrderId: string, sellerId: string): Promise<SubOrderStatus | null> {
  if (hasDatabase) {
    const s = await prisma.subOrder.findUnique({ where: { id: subOrderId } });
    if (!s || s.sellerId !== sellerId) return null;
    const next = NEXT_STATUS[s.status as SubOrderStatus];
    if (!next) return null;
    await prisma.subOrder.update({
      where: { id: subOrderId },
      data: { status: next, shippedAt: next === "SHIPPED" ? new Date() : s.shippedAt },
    });
    return next;
  }
  const s = mem.subOrders.find((x) => x.id === subOrderId);
  if (!s || s.sellerId !== sellerId) return null;
  const next = NEXT_STATUS[s.status];
  if (!next) return null;
  s.status = next;
  if (next === "SHIPPED") s.shippedAt = new Date().toISOString();
  return next;
}

// ============================================================
// Seller onboarding (Stripe Connect)
// ============================================================
export async function beginSellerOnboarding(sellerId: string): Promise<{ mode: string; accountId: string }> {
  const seller = await getSellerById(sellerId);
  if (!seller) throw new Error("Seller not found");
  const owner = await getUserById(seller.ownerId);
  const account = await createConnectAccount({
    sellerName: seller.name,
    email: owner?.email ?? "seller@vendra.shop",
  });
  if (hasDatabase) {
    await prisma.seller.update({
      where: { id: sellerId },
      data: { connectStatus: "ONBOARDING", connectAccountId: account.id },
    });
  } else {
    const s = mem.sellers.find((x) => x.id === sellerId);
    if (s) { s.connectStatus = "ONBOARDING"; s.connectAccountId = account.id; }
  }
  return { mode: stripeMode, accountId: account.id };
}

export async function completeSellerOnboarding(sellerId: string): Promise<void> {
  if (hasDatabase) {
    const s = await prisma.seller.findUnique({ where: { id: sellerId } });
    await prisma.seller.update({
      where: { id: sellerId },
      data: {
        connectStatus: "ACTIVE",
        connectAccountId: s?.connectAccountId ?? `acct_${sellerId}_demo`,
      },
    });
    return;
  }
  const s = mem.sellers.find((x) => x.id === sellerId);
  if (s) { s.connectStatus = "ACTIVE"; s.connectAccountId = s.connectAccountId ?? `acct_${sellerId}_demo`; }
}

// ============================================================
// Seller stats / earnings
// ============================================================
export interface SellerStats {
  productCount: number;
  activeProductCount: number;
  lowStockCount: number;
  orderCount: number;
  openOrderCount: number;
  grossRevenue: number;
  commissionPaid: number;
  netEarnings: number;
  paidOut: number;
  pendingPayout: number;
}

export async function getSellerStats(sellerId: string): Promise<SellerStats> {
  const [subs, products] = await Promise.all([
    getSubOrdersForSeller(sellerId),
    getSellerProducts(sellerId),
  ]);
  const grossRevenue = money(subs.reduce((s, o) => s + o.subtotal, 0));
  const commissionPaid = money(subs.reduce((s, o) => s + o.commissionAmount, 0));
  const netEarnings = money(subs.reduce((s, o) => s + o.sellerEarnings, 0));
  const delivered = subs.filter((s) => s.status === "DELIVERED");
  const paidOut = money(delivered.reduce((s, o) => s + o.sellerEarnings, 0));
  return {
    productCount: products.length,
    activeProductCount: products.filter((p) => p.status === "ACTIVE").length,
    lowStockCount: products.filter((p) => p.stock <= 25 && p.status === "ACTIVE").length,
    orderCount: subs.length,
    openOrderCount: subs.filter((s) => s.status === "PLACED" || s.status === "FULFILLED").length,
    grossRevenue,
    commissionPaid,
    netEarnings,
    paidOut,
    pendingPayout: money(netEarnings - paidOut),
  };
}

// ============================================================
// Admin — seller management + marketplace stats
// ============================================================
export interface SellerWithStats extends Seller {
  productCount: number;
  orderCount: number;
  grossRevenue: number;
  commissionGenerated: number;
  ownerName: string;
  ownerEmail: string;
}

export async function getSellersWithStats(): Promise<SellerWithStats[]> {
  const [sellers, subs, products, cats] = await Promise.all([
    getSellers(),
    getAllSubOrders(),
    hasDatabase
      ? prisma.product.findMany().then((r) => r.map(mapProduct))
      : Promise.resolve(clone(mem.products) as Product[]),
    getCategories(),
  ]);
  void cats;
  const owners = await Promise.all(sellers.map((s) => getUserById(s.ownerId)));
  const ownerById = Object.fromEntries(owners.filter(Boolean).map((o) => [o!.id, o!]));
  return sellers.map((s) => {
    const mine = subs.filter((x) => x.sellerId === s.id);
    return {
      ...s,
      productCount: products.filter((p) => p.sellerId === s.id).length,
      orderCount: mine.length,
      grossRevenue: money(mine.reduce((a, o) => a + o.subtotal, 0)),
      commissionGenerated: money(mine.reduce((a, o) => a + o.commissionAmount, 0)),
      ownerName: ownerById[s.ownerId]?.name ?? "—",
      ownerEmail: ownerById[s.ownerId]?.email ?? "—",
    };
  });
}

async function getAllSubOrders(): Promise<SubOrder[]> {
  if (hasDatabase) {
    const rows = await prisma.subOrder.findMany();
    return rows.map((s) => ({
      id: s.id, orderId: s.orderId, sellerId: s.sellerId, status: s.status,
      subtotal: toNum(s.subtotal), commissionRate: toNum(s.commissionRate),
      commissionAmount: toNum(s.commissionAmount), sellerEarnings: toNum(s.sellerEarnings),
      transferRef: s.transferRef, createdAt: iso(s.createdAt)!, shippedAt: iso(s.shippedAt),
    }));
  }
  return clone(mem.subOrders);
}

export async function setSellerStatus(sellerId: string, status: SellerStatus): Promise<void> {
  if (hasDatabase) {
    await prisma.seller.update({ where: { id: sellerId }, data: { status } });
    return;
  }
  const s = mem.sellers.find((x) => x.id === sellerId);
  if (s) s.status = status;
}

export interface MarketplaceStats {
  gmv: number;
  commissionEarned: number;
  sellerPayouts: number;
  orderCount: number;
  subOrderCount: number;
  sellerCount: number;
  approvedSellerCount: number;
  pendingSellerCount: number;
  buyerCount: number;
  productCount: number;
  commissionRate: number;
}

export async function getMarketplaceStats(): Promise<MarketplaceStats> {
  const [orders, subs, sellers, rate] = await Promise.all([
    getAllOrders(),
    getAllSubOrders(),
    getSellers(),
    getCommissionRate(),
  ]);
  let buyerCount: number;
  let productCount: number;
  if (hasDatabase) {
    buyerCount = await prisma.user.count({ where: { role: "BUYER" } });
    productCount = await prisma.product.count();
  } else {
    buyerCount = mem.users.filter((u) => u.role === "BUYER").length;
    productCount = mem.products.length;
  }
  return {
    gmv: money(orders.reduce((s, o) => s + o.subtotal, 0)),
    commissionEarned: money(subs.reduce((s, o) => s + o.commissionAmount, 0)),
    sellerPayouts: money(subs.reduce((s, o) => s + o.sellerEarnings, 0)),
    orderCount: orders.length,
    subOrderCount: subs.length,
    sellerCount: sellers.length,
    approvedSellerCount: sellers.filter((s) => s.status === "APPROVED").length,
    pendingSellerCount: sellers.filter((s) => s.status === "PENDING").length,
    buyerCount,
    productCount,
    commissionRate: rate,
  };
}
