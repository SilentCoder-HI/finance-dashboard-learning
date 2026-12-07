export const ROLES = ["superadmin", "admin", "accountant", "viewer"] as const;
export type Role = (typeof ROLES)[number];
export type Permission = string;

export interface PermissionOverrides {
  grant: Permission[];
  deny: Permission[];
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  businessType: string;
  currency: string;
  timezone: string;
  modules: string[];
  isActive: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: Role;
  companyId: string | null;
  isActive?: boolean;
  permissions: Permission[];
}

export interface AuthResponse {
  message?: string;
  user: Omit<AuthUser, "permissions">;
  permissions: Permission[];
}

export interface UserListItem {
  _id: string;
  name: string;
  username: string;
  email: string;
  role: Role;
  companyId: string | null;
  isActive: boolean;
  permissionOverrides: PermissionOverrides;
  createdAt: string;
}

export interface UserPermissionDetail {
  role: Role;
  rolePermissions: Permission[];
  overrides: PermissionOverrides;
  effective: Permission[];
}

export interface UpdateUserPermissionsBody {
  permissions: Permission[];
}

export interface Customer {
  id: string;
  companyId: string;
  name: string;
  email?: string;
  phone?: string;
  city?: string;
  status: "active" | "inactive";
}

export type InvoiceStatus = "draft" | "pending" | "paid" | "overdue" | "cancelled";

export interface Invoice {
  _id: string;
  companyId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  description?: string;
  amount: number;
  paidAmount: number;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  paidDate: string | null;
}

export type OrderStatus = "new" | "processing" | "shipped" | "delivered" | "cancelled";

export interface OrderItem {
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  companyId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  orderDate: string;
}

export const formatMoney = (minor: number, currency: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency }).format(minor / 100);

export const hasPermission = (perms: readonly Permission[], perm: Permission) =>
  perms.includes("*") || perms.includes(perm);