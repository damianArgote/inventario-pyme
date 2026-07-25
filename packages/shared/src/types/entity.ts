import type {
  MovementType,
  PaymentType,
  ReturnEntityType,
  AuditAction,
  NotificationType,
  PurchaseStatus,
  SaleStatus,
  UnitType,
} from '../enums/index.js';

export interface BusinessConfig {
  id: string;
  businessName: string;
  logo: string | null;
  taxConfig: Record<string, unknown>;
  currency: Record<string, unknown>;
  address: string | null;
  phone: string | null;
  email: string | null;
  fiscalData: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface Role {
  id: string;
  name: string;
  description: string | null;
  permissions: string[];
  isDefault: boolean;
  createdAt: Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  avatar: string | null;
  roleId: string;
  active: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  parentId: string | null;
  active: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Brand {
  id: string;
  name: string;
  description: string | null;
  logo: string | null;
  active: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  notes: string | null;
  active: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Client {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  taxId: string | null;
  creditLimit: number;
  balance: number;
  notes: string | null;
  active: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Unit {
  id: string;
  name: string;
  abbreviation: string;
  type: UnitType;
  isDefault: boolean;
  active: boolean;
  createdAt: Date;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  sku: string;
  barcode: string | null;
  categoryId: string;
  brandId: string | null;
  supplierId: string | null;
  unitId: string | null;
  cost: number;
  price: number;
  stock: number;
  minStock: number;
  image: string | null;
  active: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  alt: string | null;
  sort: number;
  createdAt: Date;
}

export interface Purchase {
  id: string;
  date: Date;
  supplierId: string;
  reference: string | null;
  notes: string | null;
  status: PurchaseStatus;
  total: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PurchaseItem {
  id: string;
  purchaseId: string;
  productId: string;
  quantity: number;
  unitCost: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  date: Date;
  clientId: string | null;
  reference: string | null;
  notes: string | null;
  status: SaleStatus;
  paymentType: PaymentType;
  total: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SaleItem {
  id: string;
  saleId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  subtotal: number;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  type: MovementType;
  quantity: number;
  reference: string | null;
  notes: string | null;
  userId: string;
  date: Date;
}

export interface Return {
  id: string;
  entityType: ReturnEntityType;
  entityId: string;
  reason: string;
  date: Date;
  createdAt: Date;
}

export interface ReturnItem {
  id: string;
  returnId: string;
  productId: string;
  quantity: number;
}

export interface AuditLog {
  id: string;
  entity: string;
  entityId: string;
  action: AuditAction;
  userId: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  timestamp: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

export interface RefreshToken {
  id: string;
  token: string;
  userId: string;
  expiresAt: Date;
  createdAt: Date;
}
