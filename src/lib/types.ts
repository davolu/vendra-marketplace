// Shared domain types (mirror the Prisma models but use plain number/string
// so the same shapes flow through both the DB and the in-memory JSON fallback).

export type Role = "BUYER" | "SELLER" | "ADMIN";
export type SellerStatus = "PENDING" | "APPROVED" | "SUSPENDED";
export type ConnectStatus = "NONE" | "ONBOARDING" | "ACTIVE";
export type ProductStatus = "ACTIVE" | "DRAFT";
export type SubOrderStatus =
  | "PLACED"
  | "FULFILLED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatarColor: string;
  password: string; // demo plaintext (fallback only)
}

export interface Seller {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  bio: string;
  city: string;
  state: string;
  accent: string;
  bannerImage: string;
  rating: number;
  ratingCount: number;
  status: SellerStatus;
  connectStatus: ConnectStatus;
  connectAccountId: string | null;
  commissionRate: number | null;
  ownerId: string;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  icon: string;
  image: string;
  blurb: string;
  sort: number;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  image: string;
  images: string[];
  stock: number;
  rating: number;
  reviewCount: number;
  sales: number;
  status: ProductStatus;
  featured: boolean;
  categoryId: string;
  sellerId: string;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  buyerId: string | null;
  authorName: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  subOrderId: string;
  productId: string | null;
  title: string;
  image: string;
  price: number;
  quantity: number;
}

export interface SubOrder {
  id: string;
  orderId: string;
  sellerId: string;
  status: SubOrderStatus;
  subtotal: number;
  commissionRate: number;
  commissionAmount: number;
  sellerEarnings: number;
  transferRef: string;
  createdAt: string;
  shippedAt: string | null;
}

export interface Order {
  id: string;
  number: string;
  buyerId: string | null;
  buyerName: string;
  buyerEmail: string;
  shipCity: string;
  subtotal: number;
  commissionTotal: number;
  sellerNetTotal: number;
  total: number;
  paymentMode: string;
  paymentRef: string;
  createdAt: string;
}

// ---- assembled view types (with relations resolved) ----

export interface ProductView extends Product {
  category: Category;
  seller: Seller;
}

export interface SubOrderView extends SubOrder {
  seller: Seller;
  items: OrderItem[];
}

export interface OrderView extends Order {
  subOrders: SubOrderView[];
}

export interface ProductDetailView extends ProductView {
  reviews: Review[];
}
