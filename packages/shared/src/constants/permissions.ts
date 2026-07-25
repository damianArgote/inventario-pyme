export const PERMISSIONS = {
  DASHBOARD: { READ: 'dashboard:read' },
  PRODUCTS: {
    READ: 'products:read',
    WRITE: 'products:write',
    DELETE: 'products:delete',
  },
  CATEGORIES: {
    READ: 'categories:read',
    WRITE: 'categories:write',
    DELETE: 'categories:delete',
  },
  BRANDS: {
    READ: 'brands:read',
    WRITE: 'brands:write',
    DELETE: 'brands:delete',
  },
  SUPPLIERS: {
    READ: 'suppliers:read',
    WRITE: 'suppliers:write',
    DELETE: 'suppliers:delete',
  },
  CLIENTS: {
    READ: 'clients:read',
    WRITE: 'clients:write',
    DELETE: 'clients:delete',
  },
  PURCHASES: {
    READ: 'purchases:read',
    WRITE: 'purchases:write',
    DELETE: 'purchases:delete',
  },
  SALES: {
    READ: 'sales:read',
    WRITE: 'sales:write',
    DELETE: 'sales:delete',
  },
  INVENTORY: {
    READ: 'inventory:read',
    WRITE: 'inventory:write',
  },
  RETURNS: {
    READ: 'returns:read',
    WRITE: 'returns:write',
  },
  USERS: {
    READ: 'users:read',
    WRITE: 'users:write',
    DELETE: 'users:delete',
  },
  ROLES: {
    READ: 'roles:read',
    WRITE: 'roles:write',
    DELETE: 'roles:delete',
  },
  CONFIG: {
    READ: 'config:read',
    WRITE: 'config:write',
  },
  AUDIT: {
    READ: 'audit:read',
  },
  REPORTS: {
    READ: 'reports:read',
    EXPORT: 'reports:export',
  },
} as const;

export type Permission = string;

export const ALL_PERMISSIONS: Permission[] = Object.values(PERMISSIONS).flatMap(
  (group) => Object.values(group) as Permission[],
);
