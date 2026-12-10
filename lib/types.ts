export type Role = "customer" | "vendor" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  isBlocked?: boolean;
  businessName?: string | null;
  subscriptionPlan?: "free" | "premium";
  subscriptionExpiresAt?: string | null;
  createdAt?: string | null;
};

export type MenuVendor = {
  id: string;
  name: string;
  ownerName?: string;
  email?: string | null;
  image?: string | null;
  businessName?: string | null;
  subscriptionPlan?: "free" | "premium";
};

export type MenuItem = {
  id: string;
  vendorId: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  image: string | null;
  status: "pending" | "approved" | "rejected" | "inactive";
  isAvailable: boolean;
  createdAt: string;
  ratingAverage: number;
  ratingCount: number;
  reviews: Review[];
  vendor: MenuVendor | null;
};

export type Review = {
  id: string;
  userId: string;
  name: string;
  image?: string | null;
  rating: number;
  comment: string;
  createdAt: string;
};

export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export type Order = {
  id: string;
  itemId: string;
  vendorId: string;
  customerId: string;
  deliveryDate: string;
  deliveryAddress: string;
  message: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string | null;
  item: {
    id: string;
    itemName: string;
    image: string | null;
    price: number;
    category: string;
  } | null;
  vendor: MenuVendor | null;
  customer: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
  } | null;
};

export type Transaction = {
  id: string;
  vendorId: string;
  vendor: {
    id: string;
    name: string;
    businessName?: string | null;
    email: string;
    image?: string | null;
  } | null;
  plan: string;
  amount: number;
  currency: string;
  status: string;
  stripeSessionId: string;
  stripeSubscriptionId?: string | null;
  createdAt: string;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type VendorStats = {
  totalMenuItems: number;
  activeMenuItems: number;
  pendingMenuItems: number;
  pendingOrders: number;
  acceptedOrders: number;
  totalOrders: number;
  subscriptionPlan: "free" | "premium";
  subscriptionExpiresAt: string | null;
  activeLimit: number | null;
  activeItemsUsed: number;
};

export type CustomerStats = {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
  cancelled: number;
};

export type AdminStats = {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalMenuItems: number;
  pendingMenuItems: number;
  totalTransactions: number;
  totalRevenue: number;
  blockedUsers: number;
};

export type MonthlyPoint = { month: string; orders: number };
