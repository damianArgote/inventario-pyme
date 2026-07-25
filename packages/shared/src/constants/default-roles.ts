import { PERMISSIONS } from './permissions.js';

export interface RoleDefinition {
  name: string;
  description: string;
  permissions: string[];
  isDefault: boolean;
}

export const DEFAULT_ROLES: RoleDefinition[] = [
  {
    name: 'Admin',
    description: 'Full system access',
    permissions: Object.values(PERMISSIONS).flatMap((group) => Object.values(group)),
    isDefault: false,
  },
  {
    name: 'Manager',
    description: 'Manage operations and reports',
    permissions: [
      PERMISSIONS.DASHBOARD.READ,
      PERMISSIONS.PRODUCTS.READ,
      PERMISSIONS.PRODUCTS.WRITE,
      PERMISSIONS.CATEGORIES.READ,
      PERMISSIONS.CATEGORIES.WRITE,
      PERMISSIONS.BRANDS.READ,
      PERMISSIONS.BRANDS.WRITE,
      PERMISSIONS.SUPPLIERS.READ,
      PERMISSIONS.SUPPLIERS.WRITE,
      PERMISSIONS.CLIENTS.READ,
      PERMISSIONS.CLIENTS.WRITE,
      PERMISSIONS.PURCHASES.READ,
      PERMISSIONS.PURCHASES.WRITE,
      PERMISSIONS.SALES.READ,
      PERMISSIONS.SALES.WRITE,
      PERMISSIONS.INVENTORY.READ,
      PERMISSIONS.INVENTORY.WRITE,
      PERMISSIONS.REPORTS.READ,
      PERMISSIONS.REPORTS.EXPORT,
      PERMISSIONS.AUDIT.READ,
    ],
    isDefault: false,
  },
  {
    name: 'Operator',
    description: 'Daily operations: sales, purchases, inventory',
    permissions: [
      PERMISSIONS.DASHBOARD.READ,
      PERMISSIONS.PRODUCTS.READ,
      PERMISSIONS.CATEGORIES.READ,
      PERMISSIONS.BRANDS.READ,
      PERMISSIONS.SUPPLIERS.READ,
      PERMISSIONS.CLIENTS.READ,
      PERMISSIONS.PURCHASES.READ,
      PERMISSIONS.PURCHASES.WRITE,
      PERMISSIONS.SALES.READ,
      PERMISSIONS.SALES.WRITE,
      PERMISSIONS.INVENTORY.READ,
      PERMISSIONS.INVENTORY.WRITE,
    ],
    isDefault: true,
  },
  {
    name: 'Viewer',
    description: 'Read-only access to all modules',
    permissions: [
      PERMISSIONS.DASHBOARD.READ,
      PERMISSIONS.PRODUCTS.READ,
      PERMISSIONS.CATEGORIES.READ,
      PERMISSIONS.BRANDS.READ,
      PERMISSIONS.SUPPLIERS.READ,
      PERMISSIONS.CLIENTS.READ,
      PERMISSIONS.PURCHASES.READ,
      PERMISSIONS.SALES.READ,
      PERMISSIONS.INVENTORY.READ,
      PERMISSIONS.REPORTS.READ,
    ],
    isDefault: false,
  },
];
