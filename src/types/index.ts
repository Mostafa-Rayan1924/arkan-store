/**
 * Domain types for the ARKAN storefront.
 * Kept independent from any data source: mocks today, REST tomorrow.
 */

export type ID = string;
export type ISODate = string;

/* ---------------------------------- catalog --------------------------------- */

export interface Category {
  id: ID;
  name: string;
  slug: string;
  description?: string;
  order: number;
  isVisible: boolean;
  createdAt: ISODate;
  updatedAt: ISODate;
  need?: Need;
  image?: string;
}

/** A value inside an option group, e.g. «150 مل» or «أصلي». */
export interface ProductOptionValue {
  id: ID;
  label: string;
  order: number;
  /** Merchant can hide one value without deactivating the whole product. */
  isAvailable: boolean;
}

/** A merchant-defined option group, e.g. «الحجم» or «النوع». No fixed enums anywhere. */
export interface ProductOptionGroup {
  id: ID;
  name: string;
  order: number;
  values: ProductOptionValue[];
}

export interface SelectedOption {
  groupId: ID;
  valueId: ID;
}

/** One purchasable combination of option values. */
export interface ProductVariant {
  id: ID;
  selectedOptions: SelectedOption[];
  price: number;
  compareAtPrice?: number;
  sku?: string;
  isAvailable: boolean;
  /** Optional: only products that track stock set this. */
  stockQuantity?: number;
  image?: string;
}

export type DataSource = 'instagram' | 'whatsapp-channel' | 'placeholder' | 'manual';

/** Shopping need used by the catalog filters (بشرة / شعر / جسم / حمام). */
export type Need = 'hair' | 'skin' | 'body' | 'bath';

export interface ProductReview {
  id: ID;
  author: string;
  rating: number;
  date: ISODate;
  body: string;
  verified: boolean;
}

export interface Product {
  id: ID;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  images: string[];
  categoryId: ID;
  isActive: boolean;
  isFeatured: boolean;
  tags: string[];
  optionGroups: ProductOptionGroup[];
  variants: ProductVariant[];
  createdAt: ISODate;
  updatedAt: ISODate;
  /** Provenance: where this record came from. Placeholder rows are never client data. */
  dataSource: DataSource;
  sourceUrl?: string;
  sourceDate?: ISODate;
  order?: number;
  /** Which needs this product serves, for the catalog filters. */
  needs: Need[];
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  isBestSeller: boolean;
}

/* ---------------------------------- bundles --------------------------------- */

export interface BundleItem {
  id: ID;
  productId: ID;
  /** Resolved from variantOptions when the bundle is created. */
  variantId?: ID;
  /** Human-authored selection, e.g. [{ groupName: 'الحجم', valueLabel: '١٠٠ مل' }]. */
  variantOptions?: { groupName: string; valueLabel: string }[];
  quantity: number;
}

export type DeliveryDiscountMode = 'none' | 'free' | 'amount' | 'percent';

export interface DeliveryDiscount {
  mode: DeliveryDiscountMode;
  value: number;
}

export interface Bundle {
  id: ID;
  name: string;
  slug: string;
  description: string;
  image?: string;
  items: BundleItem[];
  /** Sum of the selected variants at their own prices. Recomputed from live prices. */
  originalTotalPrice: number;
  bundlePrice: number;
  deliveryDiscount: DeliveryDiscount;
  startDate: ISODate;
  endDate: ISODate;
  isActive: boolean;
  createdAt: ISODate;
  updatedAt: ISODate;
}

/* ---------------------------------- offers ---------------------------------- */

export type OfferDiscountType = 'percent' | 'amount' | 'delivery-free' | 'delivery-amount';
export type OfferTarget = 'product' | 'bundle' | 'order';

export interface Offer {
  id: ID;
  name: string;
  description?: string;
  discountType: OfferDiscountType;
  discountValue: number;
  appliesTo: OfferTarget;
  targetIds: ID[];
  startDate: ISODate;
  endDate: ISODate;
  isActive: boolean;
  /** Higher wins when two offers could touch the same item. */
  priority: number;
  /** Order-level offers only apply once the items total reaches this value. */
  minOrderTotal?: number;
  createdAt: ISODate;
  updatedAt: ISODate;
}

/* ----------------------------------- cart ----------------------------------- */

export interface CartOptionSnapshot {
  groupName: string;
  valueLabel: string;
}

export interface ProductCartItem {
  id: ID;
  kind: 'product';
  productId: ID;
  variantId: ID;
  quantity: number;
  snapshot: {
    name: string;
    slug: string;
    image?: string;
    price: number;
    compareAtPrice?: number;
    options: CartOptionSnapshot[];
    isAvailable: boolean;
  };
  addedAt: ISODate;
}

export interface BundleCartItem {
  id: ID;
  kind: 'bundle';
  bundleId: ID;
  quantity: number;
  snapshot: {
    name: string;
    slug: string;
    image?: string;
    price: number;
    originalTotalPrice: number;
    contents: { name: string; options: CartOptionSnapshot[]; quantity: number }[];
    deliveryDiscount: DeliveryDiscount;
    isAvailable: boolean;
  };
  addedAt: ISODate;
}

export type CartItem = ProductCartItem | BundleCartItem;

/* --------------------------------- checkout --------------------------------- */

export interface Customer {
  name: string;
  phone: string;
  governorate: string;
  area: string;
  address: string;
  notes?: string;
}

export interface OrderTotals {
  itemsSubtotal: number;
  productDiscount: number;
  bundleSavings: number;
  deliveryFee: number;
  deliveryDiscount: number;
  total: number;
}

export type OrderStatus =
  | 'new'
  | 'review'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'completed'
  | 'cancelled';

export interface OrderLine {
  name: string;
  options: CartOptionSnapshot[];
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  kind: 'product' | 'bundle';
}

export interface Order {
  id: ID;
  number: string;
  customer: Customer;
  items: OrderLine[];
  totals: OrderTotals;
  status: OrderStatus;
  createdAt: ISODate;
  updatedAt: ISODate;
  whatsappMessage?: string;
  /** Orders created in the dashboard demo are explicitly marked. */
  isDemo: boolean;
}

/* --------------------------------- settings --------------------------------- */

export interface DeliverySettings {
  fee: number;
  freeDeliveryEnabled: boolean;
  freeDeliveryThreshold?: number;
  discountMode: DeliveryDiscountMode;
  discountValue: number;
  minimumOrder?: number;
}

export interface ThemeColors {
  charcoal: string;
  green: string;
  gold: string;
  cream: string;
}

export interface HomeContent {
  heroTitle: string;
  heroSubtitle: string;
  heroImage?: string;
  heroCtaLabel: string;
  aboutTitle: string;
  aboutBody: string;
  featureItems: { id: ID; title: string; description: string }[];
  visibleSections: {
    categories: boolean;
    featured: boolean;
    bestSellers: boolean;
    newest: boolean;
    bundles: boolean;
    offers: boolean;
    about: boolean;
    testimonials: boolean;
    contact: boolean;
  };
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  logoUrl: string;
  description: string;
  whatsappNumber: string;
  instagramUrl: string;
  whatsappChannelUrl: string;
  contactPhone: string;
  contactEmail?: string;
  address: string;
  announcement: string;
  announcementEnabled: boolean;
  /** The delivery promise shown on the home page, product page and cart. */
  deliveryNote: string;
  theme: ThemeColors;
  delivery: DeliverySettings;
  home: HomeContent;
  footerText: string;
  socialLinks: { label: string; url: string }[];
}

/* -------------------------------- analytics --------------------------------- */

export interface AnalyticsPoint {
  label: string;
  visits: number;
  productViews: number;
  whatsappClicks: number;
}

export interface AnalyticsSummary {
  visits: number;
  productViews: number;
  whatsappClicks: number;
  orders: number;
  revenue: number;
  topViewed: { productId: ID; name: string; views: number }[];
  topOrdered: { productId: ID; name: string; orders: number }[];
  topCategories: { categoryId: ID; name: string; visits: number }[];
  series: AnalyticsPoint[];
}

/* ------------------------------- view helpers ------------------------------- */

export interface ProductListFilters {
  search?: string;
  categoryId?: string;
  sort?: 'newest' | 'price-asc' | 'price-desc' | 'featured';
  availability?: 'all' | 'in-stock' | 'out-of-stock';
  featuredOnly?: boolean;
}

export interface CartPricingLine {
  itemId: ID;
  name: string;
  quantity: number;
  /** Price actually charged for the line (unit price × quantity). */
  listTotal: number;
  /** Real reduction applied on top of the price (offers only). */
  discount: number;
  /** Amount paid for the line after discounts. */
  total: number;
  /** Informational saving versus the compare-at price or buying separately. Never subtracted again. */
  savings: number;
  note?: string;
}
