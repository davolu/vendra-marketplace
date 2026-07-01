// ============================================================
// Vendra — bundled demo dataset.
// Powers the fully-populated live demo with NO database (in-memory
// fallback) and is also written to Postgres by the seeders when a
// DATABASE_URL is attached. Pure data — safe to import anywhere.
// ============================================================
import type {
  Category,
  Order,
  OrderItem,
  Product,
  Review,
  Seller,
  SubOrder,
  User,
  WishlistItem,
} from "@/lib/types";

export const BRAND = {
  name: "Vendra",
  tagline: "One cart. Every seller.",
  blurb:
    "A curated multi-vendor marketplace where independent sellers reach buyers everywhere — one seamless cart, split securely across every store.",
  domain: "vendra.shop",
};

export const DEFAULT_COMMISSION_RATE = 0.12;

const U = (id: string, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

// ------------------------------------------------------------
// Users (buyer, admin, and six seller owners)
// ------------------------------------------------------------
export const users: User[] = [
  { id: "u-buyer", email: "buyer@vendra.shop", name: "Maya Chen", role: "BUYER", avatarColor: "#3730a3", password: "buyer2026" },
  { id: "u-admin", email: "admin@vendra.shop", name: "Alex Rivera", role: "ADMIN", avatarColor: "#0f766e", password: "admin2026" },
  { id: "u-seller1", email: "seller@vendra.shop", name: "Ravi Kapoor", role: "SELLER", avatarColor: "#1d4ed8", password: "seller2026" },
  { id: "u-seller2", email: "elin@nordicnest.shop", name: "Elin Sandberg", role: "SELLER", avatarColor: "#0e7490", password: "seller2026" },
  { id: "u-seller3", email: "mateo@wildthread.shop", name: "Mateo Rossi", role: "SELLER", avatarColor: "#b45309", password: "seller2026" },
  { id: "u-seller4", email: "camille@lumiere.shop", name: "Camille Fontaine", role: "SELLER", avatarColor: "#be185d", password: "seller2026" },
  { id: "u-seller5", email: "jonas@peakandtrail.shop", name: "Jonas Berg", role: "SELLER", avatarColor: "#15803d", password: "seller2026" },
  { id: "u-seller6", email: "nadia@paperink.shop", name: "Nadia Hassan", role: "SELLER", avatarColor: "#7c3aed", password: "seller2026" },
];

// ------------------------------------------------------------
// Categories
// ------------------------------------------------------------
export const categories: Category[] = [
  { id: "c-electronics", slug: "electronics", name: "Electronics", icon: "Headphones", blurb: "Audio, wearables & gadgets", sort: 1, image: U("1498049794561-7780e7231661", 700) },
  { id: "c-home", slug: "home-kitchen", name: "Home & Kitchen", icon: "Lamp", blurb: "Homeware, decor & cookware", sort: 2, image: U("1513694203232-719a280e022f", 700) },
  { id: "c-fashion", slug: "fashion", name: "Fashion", icon: "Shirt", blurb: "Apparel, bags & accessories", sort: 3, image: U("1445205170230-053b83016050", 700) },
  { id: "c-beauty", slug: "beauty", name: "Beauty", icon: "Sparkles", blurb: "Skincare & fragrance", sort: 4, image: U("1596462502278-27bfdc403348", 700) },
  { id: "c-outdoors", slug: "outdoors", name: "Sports & Outdoors", icon: "Tent", blurb: "Gear for every adventure", sort: 5, image: U("1504280390367-361c6d9f38f4", 700) },
  { id: "c-books", slug: "books", name: "Books & Stationery", icon: "BookOpen", blurb: "Reads, journals & paper goods", sort: 6, image: U("1512820790803-83ca734da794", 700) },
];

// ------------------------------------------------------------
// Sellers (stores)
// ------------------------------------------------------------
export const sellers: Seller[] = [
  {
    id: "s-volt", slug: "voltedge-audio", name: "VoltEdge Audio", ownerId: "u-seller1",
    tagline: "Studio-grade sound, everyday prices",
    bio: "VoltEdge builds premium audio and connected gadgets tuned by real engineers. From reference headphones to pocket speakers, every product ships with a 2-year warranty.",
    city: "Austin", state: "TX", accent: "#1d4ed8", rating: 4.8, ratingCount: 1284,
    status: "APPROVED", connectStatus: "ACTIVE", connectAccountId: "acct_voltedge_demo", commissionRate: null,
    bannerImage: U("1519389950473-47ba0277781c", 1400), createdAt: "2025-11-02T10:00:00.000Z",
  },
  {
    id: "s-nest", slug: "nordic-nest", name: "Nordic Nest", ownerId: "u-seller2",
    tagline: "Scandinavian homeware, made to last",
    bio: "Handpicked ceramics, lighting and textiles from independent Nordic makers. Minimal, warm and built for daily life.",
    city: "Portland", state: "OR", accent: "#0e7490", rating: 4.9, ratingCount: 942,
    status: "APPROVED", connectStatus: "ACTIVE", connectAccountId: "acct_nordicnest_demo", commissionRate: null,
    bannerImage: U("1493663284031-b7e3aefcae8e", 1400), createdAt: "2025-11-10T10:00:00.000Z",
  },
  {
    id: "s-thread", slug: "wildthread", name: "Wildthread Apparel", ownerId: "u-seller3",
    tagline: "Rugged essentials, responsibly made",
    bio: "Organic-cotton basics and durable outerwear designed to be worn for years, not seasons. Made in fair-wage workshops.",
    city: "Denver", state: "CO", accent: "#b45309", rating: 4.7, ratingCount: 768,
    status: "APPROVED", connectStatus: "ACTIVE", connectAccountId: "acct_wildthread_demo", commissionRate: null,
    bannerImage: U("1441984904996-e0b6ba687e04", 1400), createdAt: "2025-11-18T10:00:00.000Z",
  },
  {
    id: "s-lumiere", slug: "lumiere-beauty", name: "Lumière Beauty", ownerId: "u-seller4",
    tagline: "Clean skincare that actually glows",
    bio: "Dermatologist-formulated serums and creams with clinically-backed actives. Cruelty-free, fragrance-optional, endlessly re-orderable.",
    city: "Miami", state: "FL", accent: "#be185d", rating: 4.8, ratingCount: 1103,
    status: "APPROVED", connectStatus: "ACTIVE", connectAccountId: "acct_lumiere_demo", commissionRate: null,
    bannerImage: U("1522335789203-aabd1fc54bc9", 1400), createdAt: "2025-12-01T10:00:00.000Z",
  },
  {
    id: "s-peak", slug: "peak-and-trail", name: "Peak & Trail", ownerId: "u-seller5",
    tagline: "Field-tested gear for the outdoors",
    bio: "Packs, shelters and trail essentials tested on real expeditions. Lightweight, weatherproof and guaranteed for life.",
    city: "Boulder", state: "CO", accent: "#15803d", rating: 4.6, ratingCount: 531,
    status: "APPROVED", connectStatus: "ONBOARDING", connectAccountId: null, commissionRate: null,
    bannerImage: U("1454496522488-7a8e488e8606", 1400), createdAt: "2026-01-08T10:00:00.000Z",
  },
  {
    id: "s-paper", slug: "paper-and-ink", name: "Paper & Ink Co.", ownerId: "u-seller6",
    tagline: "Indie books & beautiful stationery",
    bio: "A small-press bookshop and stationer curating standout reads, linen journals and giftable paper goods.",
    city: "Brooklyn", state: "NY", accent: "#7c3aed", rating: 4.9, ratingCount: 214,
    status: "PENDING", connectStatus: "NONE", connectAccountId: null, commissionRate: null,
    bannerImage: U("1526243741027-444d633d7365", 1400), createdAt: "2026-02-14T10:00:00.000Z",
  },
];

// ------------------------------------------------------------
// Products
// ------------------------------------------------------------
type P = Omit<Product, "image"> & { image?: string };
function product(p: P): Product {
  return { ...p, image: p.image ?? p.images[0] };
}

const raw: P[] = [
  // ---- VoltEdge Audio (electronics) ----
  { id: "aurora-wireless-headphones", slug: "aurora-wireless-headphones", title: "Aurora Wireless Headphones", categoryId: "c-electronics", sellerId: "s-volt",
    description: "Reference-tuned 40mm drivers, adaptive noise cancellation and a 40-hour battery. Memory-foam ear cushions and a featherweight frame make Aurora disappear on your head — until the music starts.",
    price: 189, stock: 42, rating: 4.8, reviewCount: 412, sales: 1890, status: "ACTIVE", featured: true, createdAt: "2026-01-04T10:00:00.000Z",
    images: [U("1505740420928-5e560c06d30e"), U("1484704849700-f032a568e944")] },
  { id: "pulse-pro-earbuds", slug: "pulse-pro-earbuds", title: "Pulse Pro Wireless Earbuds", categoryId: "c-electronics", sellerId: "s-volt",
    description: "True-wireless earbuds with spatial audio, IPX5 sweat resistance and a compact charging case delivering 28 hours total. Your daily commute, upgraded.",
    price: 129, stock: 63, rating: 4.6, reviewCount: 287, sales: 1240, status: "ACTIVE", featured: false, createdAt: "2026-01-06T10:00:00.000Z",
    images: [U("1590658268037-6bf12165a8df"), U("1606220588913-b3aacb4d2f46")] },
  { id: "nomad-bluetooth-speaker", slug: "nomad-bluetooth-speaker", title: "Nomad Portable Speaker", categoryId: "c-electronics", sellerId: "s-volt",
    description: "A pocket-sized speaker with room-filling 360° sound, 24-hour playtime and a rugged waterproof shell. Pairs two for true stereo.",
    price: 89, stock: 51, rating: 4.7, reviewCount: 198, sales: 980, status: "ACTIVE", featured: false, createdAt: "2026-01-08T10:00:00.000Z",
    images: [U("1608043152269-423dbba4e7e1"), U("1589003077984-894e133dabab")] },
  { id: "vantage-smartwatch-s2", slug: "vantage-smartwatch-s2", title: "Vantage Smartwatch S2", categoryId: "c-electronics", sellerId: "s-volt",
    description: "AMOLED always-on display, 5-day battery, GPS and 100+ workout modes. Health tracking that keeps up with your ambitions.",
    price: 219, stock: 30, rating: 4.7, reviewCount: 356, sales: 1520, status: "ACTIVE", featured: true, createdAt: "2026-01-10T10:00:00.000Z",
    images: [U("1523275335684-37898b6baf30"), U("1579586337278-3befd40fd17a")] },
  { id: "clickmaster-keyboard", slug: "clickmaster-mechanical-keyboard", title: "ClickMaster Mechanical Keyboard", categoryId: "c-electronics", sellerId: "s-volt",
    description: "Hot-swappable tactile switches, per-key RGB and a machined aluminium deck. Wireless or wired, built for people who type all day.",
    price: 109, stock: 38, rating: 4.5, reviewCount: 143, sales: 610, status: "ACTIVE", featured: false, createdAt: "2026-01-12T10:00:00.000Z",
    images: [U("1541140532154-b024d705b90a"), U("1587829741301-dc798b83add3")] },
  { id: "horizon-action-camera", slug: "horizon-4k-action-camera", title: "Horizon 4K Action Camera", categoryId: "c-electronics", sellerId: "s-volt",
    description: "Cinema-grade 4K60 capture, gimbal-smooth stabilization and a waterproof body rated to 10m. Mounts included for every adventure.",
    price: 249, stock: 22, rating: 4.6, reviewCount: 97, sales: 430, status: "ACTIVE", featured: false, createdAt: "2026-01-14T10:00:00.000Z",
    images: [U("1516035069371-29a1b244cc32"), U("1502920917128-1aa500764cbd")] },

  // ---- Nordic Nest (home) ----
  { id: "terra-stoneware-mug-set", slug: "terra-stoneware-mug-set", title: "Terra Stoneware Mug Set (4)", categoryId: "c-home", sellerId: "s-nest",
    description: "Hand-glazed stoneware mugs in warm earth tones. Microwave and dishwasher safe, generously sized for slow mornings. Set of four.",
    price: 42, stock: 74, rating: 4.9, reviewCount: 231, sales: 1310, status: "ACTIVE", featured: true, createdAt: "2026-01-05T10:00:00.000Z",
    images: [U("1514228742587-6b1558fcca3d"), U("1481833761820-0509d3217039")] },
  { id: "lumen-ceramic-lamp", slug: "lumen-ceramic-table-lamp", title: "Lumen Ceramic Table Lamp", categoryId: "c-home", sellerId: "s-nest",
    description: "A softly rounded ceramic base with a natural linen shade casts a warm, even glow. Dimmable, with a fabric braided cord.",
    price: 78, stock: 33, rating: 4.8, reviewCount: 118, sales: 540, status: "ACTIVE", featured: false, createdAt: "2026-01-07T10:00:00.000Z",
    images: [U("1507473885765-e6ed057f782c"), U("1543198126-a4d8f6a4e4c8")] },
  { id: "fjord-linen-pillow", slug: "fjord-linen-throw-pillow", title: "Fjord Linen Throw Pillow", categoryId: "c-home", sellerId: "s-nest",
    description: "Stonewashed French linen cover with a plush feather-down insert. Hidden zip, generous 20\" square. Effortless texture for any sofa.",
    price: 34, stock: 88, rating: 4.7, reviewCount: 86, sales: 470, status: "ACTIVE", featured: false, createdAt: "2026-01-09T10:00:00.000Z",
    images: [U("1555041469-a586c61ea9bc"), U("1540574163026-643ea20ade25")] },
  { id: "bryde-chefs-knife", slug: "bryde-chefs-knife", title: "Bryde 8\" Chef's Knife", categoryId: "c-home", sellerId: "s-nest",
    description: "A full-tang, high-carbon steel blade balanced for control. Hand-finished pakkawood handle. The only knife most kitchens need.",
    price: 96, stock: 41, rating: 4.9, reviewCount: 164, sales: 720, status: "ACTIVE", featured: true, createdAt: "2026-01-11T10:00:00.000Z",
    images: [U("1593618998160-e34014e67546"), U("1566454825481-9c31a3a52f39")] },
  { id: "sol-hanging-planter", slug: "sol-hanging-planter", title: "Sol Hanging Planter", categoryId: "c-home", sellerId: "s-nest",
    description: "A matte stoneware planter with a cotton macramé hanger. Drainage hole and saucer included — greenery, elevated.",
    price: 28, stock: 96, rating: 4.6, reviewCount: 73, sales: 390, status: "ACTIVE", featured: false, createdAt: "2026-01-13T10:00:00.000Z",
    images: [U("1485955900006-10f4d324d411"), U("1462530260150-162092dbf011")] },
  { id: "nord-cast-iron-pan", slug: "nord-cast-iron-pan", title: "Nord Cast-Iron Skillet", categoryId: "c-home", sellerId: "s-nest",
    description: "Pre-seasoned 10\" cast iron with a smooth machined cooking surface and dual pour spouts. Oven-safe, sear-perfect, lasts a lifetime.",
    price: 64, stock: 47, rating: 4.8, reviewCount: 129, sales: 610, status: "ACTIVE", featured: false, createdAt: "2026-01-15T10:00:00.000Z",
    images: [U("1620146344904-097a0002d1f5"), U("1556910633-5099dc3971e8")] },

  // ---- Wildthread Apparel (fashion) ----
  { id: "roam-waxed-jacket", slug: "roam-waxed-trucker-jacket", title: "Roam Waxed Trucker Jacket", categoryId: "c-fashion", sellerId: "s-thread",
    description: "A weatherproof waxed-canvas jacket with a corduroy collar and blanket lining. Ages beautifully — the more you wear it, the better it looks.",
    price: 148, stock: 29, rating: 4.7, reviewCount: 142, sales: 520, status: "ACTIVE", featured: true, createdAt: "2026-01-04T12:00:00.000Z",
    images: [U("1551028719-00167b16eac5"), U("1591047139829-d91aecb6caea")] },
  { id: "everyday-organic-tee", slug: "everyday-organic-tee", title: "Everyday Organic Cotton Tee", categoryId: "c-fashion", sellerId: "s-thread",
    description: "Mid-weight 100% organic cotton with a clean, structured fit that holds its shape wash after wash. The new white tee benchmark.",
    price: 32, stock: 120, rating: 4.6, reviewCount: 219, sales: 1640, status: "ACTIVE", featured: false, createdAt: "2026-01-06T12:00:00.000Z",
    images: [U("1521572163474-6864f9cf17ab"), U("1503341504253-dff4815485f1")] },
  { id: "trailhead-backpack", slug: "trailhead-canvas-backpack", title: "Trailhead Canvas Backpack", categoryId: "c-fashion", sellerId: "s-thread",
    description: "A 22L waxed-canvas and leather daypack with a padded laptop sleeve and lifetime-guaranteed brass hardware. City to trail in one bag.",
    price: 88, stock: 44, rating: 4.8, reviewCount: 98, sales: 410, status: "ACTIVE", featured: false, createdAt: "2026-01-08T12:00:00.000Z",
    images: [U("1548036328-c9fa89d128fa"), U("1553062407-98eeb64c6a62")] },
  { id: "summit-runner-sneakers", slug: "summit-runner-sneakers", title: "Summit Runner Sneakers", categoryId: "c-fashion", sellerId: "s-thread",
    description: "A knit-upper everyday sneaker on a responsive recycled-foam sole. Breathable, cushioned and endlessly wearable.",
    price: 124, stock: 57, rating: 4.7, reviewCount: 176, sales: 780, status: "ACTIVE", featured: true, createdAt: "2026-01-10T12:00:00.000Z",
    images: [U("1542291026-7eec264c27ff"), U("1600185365483-26d7a4cc7519")] },
  { id: "horizon-sunglasses", slug: "horizon-polarized-sunglasses", title: "Horizon Polarized Sunglasses", categoryId: "c-fashion", sellerId: "s-thread",
    description: "Hand-polished acetate frames with polarized, UV400 lenses. Lightweight, timeless and packed with a hard case.",
    price: 76, stock: 68, rating: 4.5, reviewCount: 64, sales: 300, status: "ACTIVE", featured: false, createdAt: "2026-01-12T12:00:00.000Z",
    images: [U("1511499767150-a48a237f0083"), U("1572635196237-14b3f281503f")] },
  { id: "meridian-leather-watch", slug: "meridian-leather-watch", title: "Meridian Leather Watch", categoryId: "c-fashion", sellerId: "s-thread",
    description: "A minimalist 38mm automatic with a sapphire crystal and full-grain leather strap. Quietly confident, endlessly versatile.",
    price: 156, stock: 26, rating: 4.8, reviewCount: 89, sales: 340, status: "ACTIVE", featured: false, createdAt: "2026-01-14T12:00:00.000Z",
    images: [U("1524592094714-0f0654e20314"), U("1533139502658-0198f920d8e8")] },

  // ---- Lumière Beauty (beauty) ----
  { id: "rose-hydrating-serum", slug: "rose-hydrating-serum", title: "Rosé Hydrating Serum", categoryId: "c-beauty", sellerId: "s-lumiere",
    description: "A featherlight hyaluronic + rosewater serum that plumps and calms. Layers under any moisturizer for a lit-from-within finish.",
    price: 54, stock: 82, rating: 4.9, reviewCount: 341, sales: 1720, status: "ACTIVE", featured: true, createdAt: "2026-01-05T14:00:00.000Z",
    images: [U("1620916566398-39f1143ab7be"), U("1608248543803-ba4f8c70ae0b")] },
  { id: "velvet-day-cream", slug: "velvet-day-cream", title: "Velvet Day Cream SPF 30", categoryId: "c-beauty", sellerId: "s-lumiere",
    description: "A silky daily moisturizer with mineral SPF 30, niacinamide and squalane. Hydration and protection in one clean step.",
    price: 46, stock: 90, rating: 4.7, reviewCount: 208, sales: 1120, status: "ACTIVE", featured: false, createdAt: "2026-01-07T14:00:00.000Z",
    images: [U("1571781926291-c477ebfd024b"), U("1612817288484-6f916006741a")] },
  { id: "aura-facial-cleanser", slug: "aura-facial-cleanser", title: "Aura Gentle Facial Cleanser", categoryId: "c-beauty", sellerId: "s-lumiere",
    description: "A pH-balanced gel-to-foam cleanser that removes makeup and buildup without stripping. Suitable for sensitive skin, morning and night.",
    price: 28, stock: 110, rating: 4.6, reviewCount: 154, sales: 890, status: "ACTIVE", featured: false, createdAt: "2026-01-09T14:00:00.000Z",
    images: [U("1556228720-195a672e8a03"), U("1598662779094-110c2bad80b5")] },
  { id: "nuit-eau-de-parfum", slug: "nuit-eau-de-parfum", title: "Nuit Eau de Parfum", categoryId: "c-beauty", sellerId: "s-lumiere",
    description: "An amber-vanilla fragrance with notes of bergamot, jasmine and warm cedar. Long-wearing, unisex and quietly unforgettable.",
    price: 92, stock: 37, rating: 4.8, reviewCount: 127, sales: 560, status: "ACTIVE", featured: false, createdAt: "2026-01-11T14:00:00.000Z",
    images: [U("1541643600914-78b084683601"), U("1592945403244-b3fbafd7f539")] },
  { id: "glow-vitamin-c-set", slug: "glow-vitamin-c-set", title: "Glow Vitamin C Ritual Set", categoryId: "c-beauty", sellerId: "s-lumiere",
    description: "A brightening trio: 15% vitamin C serum, antioxidant mist and eye cream. Everything you need for visibly brighter skin in four weeks.",
    price: 68, stock: 54, rating: 4.9, reviewCount: 186, sales: 940, status: "ACTIVE", featured: true, createdAt: "2026-01-13T14:00:00.000Z",
    images: [U("1596462502278-27bfdc403348"), U("1631730359585-38a4935cbdf1")] },

  // ---- Peak & Trail (outdoors) ----
  { id: "ridgeline-45l-backpack", slug: "ridgeline-45l-backpack", title: "Ridgeline 45L Backpack", categoryId: "c-outdoors", sellerId: "s-peak",
    description: "A weatherproof 45L trekking pack with an adjustable suspension, hip-belt pockets and a rain cover. Multi-day comfort that carries like a dream.",
    price: 168, stock: 34, rating: 4.7, reviewCount: 112, sales: 480, status: "ACTIVE", featured: true, createdAt: "2026-01-16T10:00:00.000Z",
    images: [U("1553062407-98eeb64c6a62"), U("1622260614153-03223fb72052")] },
  { id: "basecamp-2p-tent", slug: "basecamp-2p-tent", title: "Basecamp 2-Person Tent", categoryId: "c-outdoors", sellerId: "s-peak",
    description: "A freestanding 3-season tent that pitches in minutes, sleeps two with room to spare and shrugs off wind and rain. Under 2.4kg packed.",
    price: 229, stock: 19, rating: 4.6, reviewCount: 78, sales: 260, status: "ACTIVE", featured: false, createdAt: "2026-01-18T10:00:00.000Z",
    images: [U("1504280390367-361c6d9f38f4"), U("1478131143081-80f7f84ca84d")] },
  { id: "cascade-insulated-bottle", slug: "cascade-insulated-bottle", title: "Cascade Insulated Bottle", categoryId: "c-outdoors", sellerId: "s-peak",
    description: "Double-wall stainless steel keeps drinks cold 24h or hot 12h. Leakproof cap, 750ml, powder-coated to survive the trail.",
    price: 36, stock: 130, rating: 4.8, reviewCount: 203, sales: 1180, status: "ACTIVE", featured: false, createdAt: "2026-01-20T10:00:00.000Z",
    images: [U("1602143407151-7111542de6e8"), U("1523362289600-a70b4a0e09aa")] },
  { id: "flow-cork-yoga-mat", slug: "flow-cork-yoga-mat", title: "Flow Cork Yoga Mat", categoryId: "c-outdoors", sellerId: "s-peak",
    description: "A natural cork-over-rubber mat with a self-cooling, no-slip surface that grips better as you sweat. Includes a carry strap.",
    price: 58, stock: 61, rating: 4.7, reviewCount: 96, sales: 420, status: "ACTIVE", featured: false, createdAt: "2026-01-22T10:00:00.000Z",
    images: [U("1518611012118-696072aa579a"), U("1592432678016-e910b452f9a2")] },
  { id: "trailblazer-trekking-poles", slug: "trailblazer-trekking-poles", title: "Trailblazer Trekking Poles", categoryId: "c-outdoors", sellerId: "s-peak",
    description: "Featherweight carbon poles with cork grips, quick-lock adjustment and shock absorption. Fold down to fit any pack.",
    price: 74, stock: 48, rating: 4.6, reviewCount: 54, sales: 210, status: "ACTIVE", featured: false, createdAt: "2026-01-24T10:00:00.000Z",
    images: [U("1551632811-561732d1e306"), U("1533240332313-0db49b459ad6")] },
  { id: "grizzly-down-sleeping-bag", slug: "grizzly-down-sleeping-bag", title: "Grizzly Down Sleeping Bag", categoryId: "c-outdoors", sellerId: "s-peak",
    description: "A 650-fill down bag rated to -7°C with a draft collar and snag-free zipper. Warm, packable and ready for shoulder-season nights.",
    price: 139, stock: 27, rating: 4.7, reviewCount: 61, sales: 190, status: "ACTIVE", featured: false, createdAt: "2026-01-26T10:00:00.000Z",
    images: [U("1478131143081-80f7f84ca84d"), U("1471039497385-b6d6ba609f9c")] },

  // ---- Paper & Ink Co. (books, pending seller) ----
  { id: "cartographers-atlas", slug: "the-cartographers-atlas", title: "The Cartographer's Atlas (Hardcover)", categoryId: "c-books", sellerId: "s-paper",
    description: "A lavishly illustrated hardcover charting the history of mapmaking, from ancient star charts to satellite imagery. A gift-worthy coffee-table read.",
    price: 32, stock: 40, rating: 4.9, reviewCount: 48, sales: 160, status: "ACTIVE", featured: true, createdAt: "2026-02-15T10:00:00.000Z",
    images: [U("1512820790803-83ca734da794"), U("1544716278-ca5e3f4abd8c")] },
  { id: "linen-journal", slug: "linen-hardcover-journal", title: "Linen Hardcover Journal", categoryId: "c-books", sellerId: "s-paper",
    description: "A 192-page dot-grid journal bound in natural linen with a ribbon marker and lay-flat binding. Made for ideas that deserve nice paper.",
    price: 24, stock: 85, rating: 4.8, reviewCount: 72, sales: 300, status: "ACTIVE", featured: false, createdAt: "2026-02-16T10:00:00.000Z",
    images: [U("1531346878377-a5be20888e57"), U("1517971129774-8a2b38fa128e")] },
  { id: "quiet-mornings-poetry", slug: "quiet-mornings-poetry", title: "\"Quiet Mornings\" — Poetry", categoryId: "c-books", sellerId: "s-paper",
    description: "A slim, beautifully typeset collection of poems about slowness, coffee and light. The perfect bedside or gift book.",
    price: 18, stock: 66, rating: 4.7, reviewCount: 39, sales: 140, status: "ACTIVE", featured: false, createdAt: "2026-02-17T10:00:00.000Z",
    images: [U("1544947950-fa07a98d237f"), U("1474932430478-367dbb6832c1")] },
  { id: "vintage-book-bundle", slug: "vintage-book-bundle", title: "Vintage Classics Bundle (Set of 3)", categoryId: "c-books", sellerId: "s-paper",
    description: "A curated trio of clothbound classics with foil-stamped spines. Titles vary by stock — always a handsome shelf addition.",
    price: 45, stock: 30, rating: 4.9, reviewCount: 27, sales: 90, status: "ACTIVE", featured: false, createdAt: "2026-02-18T10:00:00.000Z",
    images: [U("1524995997946-a1c2e315a42f"), U("1495640388908-05fa85288e61")] },
];

export const products: Product[] = raw.map(product);

// ------------------------------------------------------------
// Reviews (a curated sample per popular product)
// ------------------------------------------------------------
function rev(id: string, productId: string, authorName: string, rating: number, title: string, body: string, day: string): Review {
  return { id, productId, buyerId: null, authorName, rating, title, body, createdAt: `2026-0${day}` };
}
export const reviews: Review[] = [
  rev("rv-1", "aurora-wireless-headphones", "Daniel W.", 5, "Best headphones I've owned", "The noise cancellation is genuinely astonishing and the battery just doesn't quit. Worth every penny.", "3-02T10:00:00.000Z"),
  rev("rv-2", "aurora-wireless-headphones", "Priya S.", 5, "Studio sound, comfy fit", "I wear these for 8-hour workdays and forget they're on. Bass is tight, not muddy.", "3-08T10:00:00.000Z"),
  rev("rv-3", "aurora-wireless-headphones", "Marcus T.", 4, "Excellent, minor app quirks", "Sound is 10/10. The companion app crashed once but a reinstall fixed it.", "3-15T10:00:00.000Z"),
  rev("rv-4", "vantage-smartwatch-s2", "Elena R.", 5, "Battery life is unreal", "Five full days between charges with GPS runs. Screen is gorgeous in sunlight.", "3-05T10:00:00.000Z"),
  rev("rv-5", "vantage-smartwatch-s2", "Chris H.", 4, "Great value smartwatch", "Does 90% of what the big brands do at half the price. Sleep tracking is accurate.", "3-12T10:00:00.000Z"),
  rev("rv-6", "terra-stoneware-mug-set", "Sophie L.", 5, "Absolutely beautiful", "The glaze is even nicer in person. Perfect weight and they've survived the dishwasher daily.", "3-04T10:00:00.000Z"),
  rev("rv-7", "terra-stoneware-mug-set", "Grace K.", 5, "My favourite mugs", "Bought a second set as a gift. Warm colours, generous size, feels handmade.", "3-11T10:00:00.000Z"),
  rev("rv-8", "bryde-chefs-knife", "James O.", 5, "Razor sharp out of the box", "Cuts tomatoes like paper. Balance is perfect and the handle feels premium.", "3-06T10:00:00.000Z"),
  rev("rv-9", "rose-hydrating-serum", "Amara D.", 5, "My skin drinks it up", "Two weeks in and my skin looks plumper and calmer. No sticky residue at all.", "3-03T10:00:00.000Z"),
  rev("rv-10", "rose-hydrating-serum", "Bianca M.", 5, "Holy grail hydration", "Layers perfectly under SPF. Repurchased twice already.", "3-09T10:00:00.000Z"),
  rev("rv-11", "rose-hydrating-serum", "Tara V.", 4, "Lovely, wish it were bigger", "Works beautifully but I go through it fast. Would love a jumbo size.", "3-16T10:00:00.000Z"),
  rev("rv-12", "roam-waxed-jacket", "Owen P.", 5, "Ages like a good pair of boots", "Rained on twice, stayed bone dry. The waxed canvas is already developing character.", "3-07T10:00:00.000Z"),
  rev("rv-13", "summit-runner-sneakers", "Naomi F.", 5, "All-day comfort", "Wore them straight out of the box for a city walking tour. Zero break-in needed.", "3-10T10:00:00.000Z"),
  rev("rv-14", "ridgeline-45l-backpack", "Liam C.", 5, "Carried it 60 miles", "The suspension makes a heavy load feel manageable. Thoughtful pockets everywhere.", "3-13T10:00:00.000Z"),
  rev("rv-15", "glow-vitamin-c-set", "Hannah B.", 5, "Visible glow in a month", "Dark spots faded and my skin looks brighter. The whole ritual feels a little luxurious.", "3-14T10:00:00.000Z"),
  rev("rv-16", "cascade-insulated-bottle", "Diego M.", 5, "Ice survives a full workday", "Genuinely still had ice after 10 hours in a hot car. Zero leaks in my bag.", "3-17T10:00:00.000Z"),
  rev("rv-17", "nomad-bluetooth-speaker", "Ava R.", 4, "Punches above its size", "Loud, clear and the battery lasts a whole beach day. Bass is surprisingly full.", "3-18T10:00:00.000Z"),
  rev("rv-18", "cartographers-atlas", "Wesley N.", 5, "A stunning gift book", "Gave it to my dad and he hasn't put it down. The illustrations are museum quality.", "3-19T10:00:00.000Z"),
];

// ------------------------------------------------------------
// Wishlist (buyer Maya)
// ------------------------------------------------------------
export const wishlist: WishlistItem[] = [
  { id: "w-1", userId: "u-buyer", productId: "vantage-smartwatch-s2", createdAt: "2026-03-20T10:00:00.000Z" },
  { id: "w-2", userId: "u-buyer", productId: "bryde-chefs-knife", createdAt: "2026-03-21T10:00:00.000Z" },
  { id: "w-3", userId: "u-buyer", productId: "glow-vitamin-c-set", createdAt: "2026-03-22T10:00:00.000Z" },
];

// ------------------------------------------------------------
// Orders (with per-seller sub-orders + split/commission math)
// ------------------------------------------------------------
const COMMISSION = DEFAULT_COMMISSION_RATE;
function money(n: number): number {
  return Math.round(n * 100) / 100;
}

interface SeedLine { productId: string; quantity: number }
interface SeedSub { sellerId: string; status: SubOrder["status"]; lines: SeedLine[]; shippedAt?: string | null }
interface SeedOrder {
  id: string; number: string; buyerId: string | null; buyerName: string; buyerEmail: string;
  shipCity: string; createdAt: string; subs: SeedSub[];
}

const productById = Object.fromEntries(products.map((p) => [p.id, p]));

const seedOrders: SeedOrder[] = [
  {
    id: "o-1042", number: "VN-1042", buyerId: "u-buyer", buyerName: "Maya Chen", buyerEmail: "buyer@vendra.shop",
    shipCity: "Seattle, WA", createdAt: "2026-06-24T15:20:00.000Z",
    subs: [
      { sellerId: "s-volt", status: "SHIPPED", shippedAt: "2026-06-25T09:00:00.000Z", lines: [{ productId: "aurora-wireless-headphones", quantity: 1 }, { productId: "pulse-pro-earbuds", quantity: 1 }] },
      { sellerId: "s-nest", status: "PLACED", lines: [{ productId: "terra-stoneware-mug-set", quantity: 1 }] },
    ],
  },
  {
    id: "o-1041", number: "VN-1041", buyerId: null, buyerName: "Tom Becker", buyerEmail: "tom.becker@example.com",
    shipCity: "Chicago, IL", createdAt: "2026-06-22T11:05:00.000Z",
    subs: [
      { sellerId: "s-volt", status: "FULFILLED", lines: [{ productId: "vantage-smartwatch-s2", quantity: 1 }] },
    ],
  },
  {
    id: "o-1040", number: "VN-1040", buyerId: "u-buyer", buyerName: "Maya Chen", buyerEmail: "buyer@vendra.shop",
    shipCity: "Seattle, WA", createdAt: "2026-06-18T18:42:00.000Z",
    subs: [
      { sellerId: "s-lumiere", status: "SHIPPED", shippedAt: "2026-06-19T10:00:00.000Z", lines: [{ productId: "rose-hydrating-serum", quantity: 2 }, { productId: "velvet-day-cream", quantity: 1 }] },
    ],
  },
  {
    id: "o-1039", number: "VN-1039", buyerId: null, buyerName: "Sarah Nguyen", buyerEmail: "sarah.n@example.com",
    shipCity: "Denver, CO", createdAt: "2026-06-10T14:15:00.000Z",
    subs: [
      { sellerId: "s-thread", status: "DELIVERED", shippedAt: "2026-06-11T09:00:00.000Z", lines: [{ productId: "roam-waxed-jacket", quantity: 1 }, { productId: "everyday-organic-tee", quantity: 2 }] },
      { sellerId: "s-peak", status: "DELIVERED", shippedAt: "2026-06-11T09:00:00.000Z", lines: [{ productId: "cascade-insulated-bottle", quantity: 1 }] },
    ],
  },
];

const _orders: Order[] = [];
const _subOrders: SubOrder[] = [];
const _orderItems: OrderItem[] = [];

for (const o of seedOrders) {
  let orderSubtotal = 0;
  let orderCommission = 0;
  let orderNet = 0;
  o.subs.forEach((s, si) => {
    const subId = `${o.id}-s${si + 1}`;
    let subSubtotal = 0;
    s.lines.forEach((l, li) => {
      const p = productById[l.productId];
      const line = money(p.price * l.quantity);
      subSubtotal += line;
      _orderItems.push({
        id: `${subId}-i${li + 1}`, subOrderId: subId, productId: p.id,
        title: p.title, image: p.image, price: p.price, quantity: l.quantity,
      });
    });
    subSubtotal = money(subSubtotal);
    const commission = money(subSubtotal * COMMISSION);
    const net = money(subSubtotal - commission);
    _subOrders.push({
      id: subId, orderId: o.id, sellerId: s.sellerId, status: s.status,
      subtotal: subSubtotal, commissionRate: COMMISSION, commissionAmount: commission,
      sellerEarnings: net, transferRef: `tr_${o.number.toLowerCase()}_${si + 1}`,
      createdAt: o.createdAt, shippedAt: s.shippedAt ?? null,
    });
    orderSubtotal += subSubtotal;
    orderCommission += commission;
    orderNet += net;
  });
  _orders.push({
    id: o.id, number: o.number, buyerId: o.buyerId, buyerName: o.buyerName, buyerEmail: o.buyerEmail,
    shipCity: o.shipCity, subtotal: money(orderSubtotal), commissionTotal: money(orderCommission),
    sellerNetTotal: money(orderNet), total: money(orderSubtotal), paymentMode: "mock",
    paymentRef: `pi_${o.number.toLowerCase()}_demo`, createdAt: o.createdAt,
  });
}

export const orders: Order[] = _orders;
export const subOrders: SubOrder[] = _subOrders;
export const orderItems: OrderItem[] = _orderItems;

export const settings = {
  id: "platform",
  commissionRate: DEFAULT_COMMISSION_RATE,
  currency: "USD",
};
