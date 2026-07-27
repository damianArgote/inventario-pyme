import {
  PrismaClient,
  UnitType,
  MovementType,
  PaymentType,
  SaleStatus,
  PurchaseStatus,
} from '@prisma/client';
import { randomUUID } from 'node:crypto';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// ─── Roles ──────────────────────────────────────────────────
const ROLES = [
  {
    id: randomUUID(),
    name: 'Admin',
    description: 'Full system access',
    permissions: [
      'dashboard:read',
      'products:read',
      'products:write',
      'products:delete',
      'categories:read',
      'categories:write',
      'categories:delete',
      'brands:read',
      'brands:write',
      'brands:delete',
      'suppliers:read',
      'suppliers:write',
      'suppliers:delete',
      'clients:read',
      'clients:write',
      'clients:delete',
      'purchases:read',
      'purchases:write',
      'purchases:delete',
      'sales:read',
      'sales:write',
      'sales:delete',
      'inventory:read',
      'inventory:write',
      'returns:read',
      'returns:write',
      'users:read',
      'users:write',
      'users:delete',
      'roles:read',
      'roles:write',
      'roles:delete',
      'config:read',
      'config:write',
      'audit:read',
      'reports:read',
      'reports:export',
    ],
    isDefault: false,
  },
  {
    id: randomUUID(),
    name: 'Manager',
    description: 'Manage operations and reports',
    permissions: [
      'dashboard:read',
      'products:read',
      'products:write',
      'categories:read',
      'categories:write',
      'brands:read',
      'brands:write',
      'suppliers:read',
      'suppliers:write',
      'clients:read',
      'clients:write',
      'purchases:read',
      'purchases:write',
      'sales:read',
      'sales:write',
      'inventory:read',
      'inventory:write',
      'reports:read',
      'reports:export',
      'audit:read',
    ],
    isDefault: false,
  },
  {
    id: randomUUID(),
    name: 'Operator',
    description: 'Daily operations',
    permissions: [
      'dashboard:read',
      'products:read',
      'categories:read',
      'brands:read',
      'suppliers:read',
      'clients:read',
      'purchases:read',
      'purchases:write',
      'sales:read',
      'sales:write',
      'inventory:read',
      'inventory:write',
    ],
    isDefault: true,
  },
  {
    id: randomUUID(),
    name: 'Viewer',
    description: 'Read-only access',
    permissions: [
      'dashboard:read',
      'products:read',
      'categories:read',
      'brands:read',
      'suppliers:read',
      'clients:read',
      'purchases:read',
      'sales:read',
      'inventory:read',
      'reports:read',
    ],
    isDefault: false,
  },
];

// ─── Units ──────────────────────────────────────────────────
const UNITS = [
  { name: 'Kilogram', abbreviation: 'kg', type: UnitType.WEIGHT },
  { name: 'Gram', abbreviation: 'g', type: UnitType.WEIGHT },
  { name: 'Pound', abbreviation: 'lb', type: UnitType.WEIGHT },
  { name: 'Ounce', abbreviation: 'oz', type: UnitType.WEIGHT },
  { name: 'Liter', abbreviation: 'L', type: UnitType.VOLUME },
  { name: 'Milliliter', abbreviation: 'mL', type: UnitType.VOLUME },
  { name: 'Gallon', abbreviation: 'gal', type: UnitType.VOLUME },
  { name: 'Meter', abbreviation: 'm', type: UnitType.LENGTH },
  { name: 'Centimeter', abbreviation: 'cm', type: UnitType.LENGTH },
  { name: 'Inch', abbreviation: 'in', type: UnitType.LENGTH },
  { name: 'Unit', abbreviation: 'u', type: UnitType.UNIT },
  { name: 'Piece', abbreviation: 'pc', type: UnitType.UNIT },
  { name: 'Box', abbreviation: 'box', type: UnitType.UNIT },
  { name: 'Pack', abbreviation: 'pkg', type: UnitType.UNIT },
];

// ─── Clothing Business Data ──────────────────────────────────

const CATEGORIES = [
  { name: 'Hombre', description: 'Ropa para hombre' },
  { name: 'Mujer', description: 'Ropa para mujer' },
  { name: 'Niños', description: 'Ropa para niños' },
  { name: 'Accesorios', description: 'Accesorios y complementos' },
  { name: 'Calzado', description: 'Zapatos y zapatillas' },
];

const BRANDS = [
  { name: 'Nike', description: 'Ropa y calzado deportivo' },
  { name: 'Adidas', description: 'Ropa deportiva y casual' },
  { name: 'Zara', description: 'Moda contemporánea' },
  { name: 'H&M', description: 'Moda accesible' },
  { name: "Levi's", description: 'Jeans y casual wear' },
  { name: 'Tommy Hilfiger', description: 'Moda premium casual' },
  { name: 'Calvin Klein', description: 'Moda minimalista' },
  { name: 'Puma', description: 'Ropa deportiva y lifestyle' },
];

const SUPPLIERS = [
  {
    name: 'Textiles del Sur S.A.',
    contactName: 'Carlos Méndez',
    email: 'carlos@textilesdelsur.com',
    phone: '+54 11 4567-8901',
    address: 'Av. Industrial 1234, Buenos Aires',
    notes: 'Proveedor principal de telas',
  },
  {
    name: 'Importaciones Globales',
    contactName: 'María García',
    email: 'maria@importglobales.com',
    phone: '+54 11 5678-9012',
    address: 'Calle Comercio 567, Córdoba',
    notes: 'Importador de marcas internacionales',
  },
  {
    name: 'Distribución Rápida',
    contactName: 'Juan López',
    email: 'juan@distrapida.com',
    phone: '+54 11 6789-0123',
    address: 'Parque Industrial 890, Rosario',
    notes: 'Distribución en todo el país',
  },
  {
    name: 'Fábrica de Jeans',
    contactName: 'Roberto Díaz',
    email: 'roberto@fjeans.com',
    phone: '+54 11 7890-1234',
    address: 'Zona Franca 456, Mendoza',
    notes: 'Especialista en denim',
  },
];

const CLIENTS = [
  {
    name: 'Pedro Martínez',
    email: 'pedro.martinez@email.com',
    phone: '+54 11 1234-5678',
    address: 'Av. Corrientes 1234, Piso 5, Buenos Aires',
    creditLimit: 50000,
    creditBalance: 12500,
    notes: 'Cliente frecuente, compra mensual',
  },
  {
    name: 'Laura Sánchez',
    email: 'laura.sanchez@email.com',
    phone: '+54 11 2345-6789',
    address: 'Calle Florida 567, Buenos Aires',
    creditLimit: 30000,
    creditBalance: 0,
    notes: 'Cliente premium',
  },
  {
    name: 'Martín Fernández',
    email: 'martin.fernandez@email.com',
    phone: '+54 11 3456-7890',
    address: 'Av. Santa Fe 890, Buenos Aires',
    creditLimit: 25000,
    creditBalance: 8000,
    notes: 'Compra por mayor',
  },
  {
    name: 'Lucía Torres',
    email: 'lucia.torres@email.com',
    phone: '+54 11 4567-8901',
    address: 'Calle Reconquista 123, Buenos Aires',
    creditLimit: 40000,
    creditBalance: 15000,
    notes: 'Distribuidora regional',
  },
  {
    name: 'Gonzalo Ruiz',
    email: 'gonzalo.ruiz@email.com',
    phone: '+54 11 5678-9012',
    address: 'Av. Libertador 456, Buenos Aires',
    creditLimit: 20000,
    creditBalance: 0,
    notes: 'Cliente nuevo',
  },
];

const PRODUCTS = [
  // Hombre - Remeras
  {
    name: 'Remera Básica Algodón',
    sku: 'REM-H-001',
    barcode: '7791234560011',
    description: 'Remera básica de algodón 100%',
    cost: 2500,
    price: 5999,
    minStock: 20,
    stock: 45,
  },
  {
    name: 'Remera Polo',
    sku: 'REM-H-002',
    barcode: '7791234560028',
    description: 'Polo de piqué con logo bordado',
    cost: 3500,
    price: 8999,
    minStock: 15,
    stock: 32,
  },
  {
    name: 'Remera Deportiva Dry-Fit',
    sku: 'REM-H-003',
    barcode: '7791234560035',
    description: 'Tela tecnología dry-fit',
    cost: 4000,
    price: 9999,
    minStock: 20,
    stock: 28,
  },
  // Hombre - Camisas
  {
    name: 'Camisa Formal Algodón',
    sku: 'CAM-H-001',
    barcode: '7791234560042',
    description: 'Camisa formal de algodón',
    cost: 5000,
    price: 12999,
    minStock: 10,
    stock: 18,
  },
  {
    name: 'Camisa Casual Linen',
    sku: 'CAM-H-002',
    barcode: '7791234560059',
    description: 'Camisa casual de lino',
    cost: 6000,
    price: 14999,
    minStock: 10,
    stock: 12,
  },
  // Hombre - Pantalones
  {
    name: 'Jeans Slim Fit',
    sku: 'JEA-H-001',
    barcode: '7791234560066',
    description: 'Jeans denim azul oscuro',
    cost: 8000,
    price: 18999,
    minStock: 15,
    stock: 25,
  },
  {
    name: 'Pantalón Cargo',
    sku: 'PAN-H-001',
    barcode: '7791234560073',
    description: 'Pantalón cargo con bolsillos',
    cost: 7000,
    price: 16999,
    minStock: 10,
    stock: 14,
  },
  {
    name: 'Bermuda Jean',
    sku: 'BER-H-001',
    barcode: '7791234560080',
    description: 'Bermuda de jean cortado',
    cost: 5000,
    price: 12999,
    minStock: 15,
    stock: 22,
  },
  // Hombre - Camperas
  {
    name: 'Campera Bomber',
    sku: 'CMP-H-001',
    barcode: '7791234560097',
    description: 'Campera bomber nylon',
    cost: 15000,
    price: 34999,
    minStock: 5,
    stock: 8,
  },
  {
    name: 'Campera Denim',
    sku: 'CMP-H-002',
    barcode: '7791234560103',
    description: 'Campera jean clásica',
    cost: 12000,
    price: 28999,
    minStock: 5,
    stock: 6,
  },

  // Mujer - Remeras
  {
    name: 'Blusa Floral',
    sku: 'BLU-M-001',
    barcode: '7791234560110',
    description: 'Blusa estampado floral',
    cost: 3500,
    price: 8999,
    minStock: 15,
    stock: 28,
  },
  {
    name: 'Remera Cropped',
    sku: 'REM-M-001',
    barcode: '7791234560127',
    description: 'Remera cropped de algodón',
    cost: 2500,
    price: 6999,
    minStock: 20,
    stock: 35,
  },
  {
    name: 'Top Deportivo',
    sku: 'TOP-M-001',
    barcode: '7791234560134',
    description: 'Top deportivo soporte medio',
    cost: 3000,
    price: 7999,
    minStock: 15,
    stock: 22,
  },
  // Mujer - Vestidos
  {
    name: 'Vestido Casual',
    sku: 'VES-M-001',
    barcode: '7791234560141',
    description: 'Vestido casual verano',
    cost: 6000,
    price: 14999,
    minStock: 10,
    stock: 15,
  },
  {
    name: 'Vestido Fiesta',
    sku: 'VES-M-002',
    barcode: '7791234560158',
    description: 'Vestido elegante con lentejuelas',
    cost: 12000,
    price: 29999,
    minStock: 5,
    stock: 7,
  },
  // Mujer - Jeans
  {
    name: 'Jeans Mom Fit',
    sku: 'JEA-M-001',
    barcode: '7791234560165',
    description: 'Jeans mom fit alta cintura',
    cost: 7000,
    price: 17999,
    minStock: 15,
    stock: 20,
  },
  {
    name: 'Leggings Deportivos',
    sku: 'LEG-M-001',
    barcode: '7791234560172',
    description: 'Leggings compresión deportiva',
    cost: 4000,
    price: 9999,
    minStock: 20,
    stock: 30,
  },
  // Mujer - Faldas
  {
    name: 'Falda Midi',
    sku: 'FAL-M-001',
    barcode: '7791234560189',
    description: 'Falda midi plisada',
    cost: 5000,
    price: 12999,
    minStock: 10,
    stock: 12,
  },

  // Niños
  {
    name: 'Remera Niño Estampada',
    sku: 'REM-N-001',
    barcode: '7791234560196',
    description: 'Remera con estampado infantil',
    cost: 2000,
    price: 4999,
    minStock: 25,
    stock: 40,
  },
  {
    name: 'Jean Niño',
    sku: 'JEA-N-001',
    barcode: '7791234560202',
    description: 'Jeans niño elástico',
    cost: 4000,
    price: 9999,
    minStock: 15,
    stock: 18,
  },
  {
    name: 'Buzo Infantil',
    sku: 'BUZ-N-001',
    barcode: '7791234560219',
    description: 'Buzo con cierre zipper',
    cost: 5000,
    price: 12999,
    minStock: 10,
    stock: 14,
  },
  {
    name: 'Conjunto Bebé',
    sku: 'CON-N-001',
    barcode: '7791234560226',
    description: 'Conjunto remera + pantalón bebé',
    cost: 3000,
    price: 7999,
    minStock: 20,
    stock: 25,
  },

  // Accesorios
  {
    name: 'Gorra Clásica',
    sku: 'GOR-A-001',
    barcode: '7791234560233',
    description: 'Gorra ajustable con logo',
    cost: 1500,
    price: 3999,
    minStock: 20,
    stock: 35,
  },
  {
    name: 'Cinturón Cuero',
    sku: 'CIN-A-001',
    barcode: '7791234560240',
    description: 'Cinturón cuero genuino',
    cost: 4000,
    price: 9999,
    minStock: 10,
    stock: 15,
  },
  {
    name: 'Bufanda Invierno',
    sku: 'BUF-A-001',
    barcode: '7791234560257',
    description: 'Bufanda tejida lana merino',
    cost: 3000,
    price: 7999,
    minStock: 15,
    stock: 18,
  },
  {
    name: 'Gafas de Sol',
    sku: 'GAF-A-001',
    barcode: '7791234560264',
    description: 'Gafas de sol polarizadas',
    cost: 5000,
    price: 12999,
    minStock: 10,
    stock: 12,
  },
  {
    name: 'Mochila Urbana',
    sku: 'MOC-A-001',
    barcode: '7791234560271',
    description: 'Mochila resistente agua',
    cost: 6000,
    price: 14999,
    minStock: 10,
    stock: 10,
  },
  {
    name: 'Reloj Casual',
    sku: 'REL-A-001',
    barcode: '7791234560288',
    description: 'Reloj analógico cuero',
    cost: 8000,
    price: 19999,
    minStock: 5,
    stock: 6,
  },

  // Calzado
  {
    name: 'Zapatillas Running',
    sku: 'ZAP-C-001',
    barcode: '7791234560295',
    description: 'Zapatillas running amortiguación',
    cost: 12000,
    price: 28999,
    minStock: 10,
    stock: 15,
  },
  {
    name: 'Zapatillas Casual',
    sku: 'ZAP-C-002',
    barcode: '7791234560301',
    description: 'Zapatillas lifestyle urbanas',
    cost: 10000,
    price: 24999,
    minStock: 10,
    stock: 12,
  },
  {
    name: 'Botas Cuero',
    sku: 'BOT-C-001',
    barcode: '7791234560318',
    description: 'Botas cuero con cordones',
    cost: 18000,
    price: 42999,
    minStock: 5,
    stock: 7,
  },
  {
    name: 'Ojotas Verano',
    sku: 'OJO-C-001',
    barcode: '7791234560325',
    description: 'Ojotas de goma cómodas',
    cost: 2000,
    price: 5999,
    minStock: 25,
    stock: 40,
  },
  {
    name: 'Zapatos Formal',
    sku: 'ZAP-C-003',
    barcode: '7791234560332',
    description: 'Zapatos cuero formal',
    cost: 15000,
    price: 35999,
    minStock: 5,
    stock: 8,
  },
];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  console.log('🏪 Seeding clothing business database...\n');

  // ─── 1. Roles ───
  const roleMap: Record<string, string> = {};
  for (const role of ROLES) {
    const r = await prisma.role.upsert({
      where: { name: role.name },
      update: { permissions: role.permissions },
      create: role,
    });
    roleMap[role.name] = r.id;
  }
  console.log(`  ✅ ${ROLES.length} roles`);

  // ─── 2. Units ───
  for (const unit of UNITS) {
    await prisma.unit.upsert({
      where: { name: unit.name },
      update: {},
      create: { ...unit, isDefault: true },
    });
  }
  console.log(`  ✅ ${UNITS.length} units`);

  // ─── 3. Business Config ───
  await prisma.businessConfig.create({
    data: {
      businessName: 'Moda Express - Tienda de Ropa',
      taxConfig: { rates: [{ name: 'IVA', rate: 21 }], includedInPrice: false },
      currency: { code: 'ARS', symbol: '$', name: 'Peso Argentino' },
      address: 'Av. Corrientes 4567, CABA, Argentina',
      phone: '+54 11 4800-1234',
      email: 'info@modaexpress.com',
      fiscalData: {
        taxId: '30-71234567-9',
        registration: 'CUIT',
        taxType: 'Responsable Inscripto',
      },
    },
  });
  console.log('  ✅ Business config');

  // ─── 4. Admin User ───
  const hashedPassword = await bcrypt.hash('admin123', 12);
  await prisma.user.upsert({
    where: { email: 'admin@modaexpress.com' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@modaexpress.com',
      password: hashedPassword,
      roleId: roleMap['Admin'],
      active: true,
    },
  });
  console.log('  ✅ Admin user (admin@modaexpress.com / admin123)');

  // ─── 5. Categories ───
  const categoryMap: Record<string, string> = {};
  for (const cat of CATEGORIES) {
    const c = await prisma.category.create({ data: cat });
    categoryMap[cat.name] = c.id;
  }
  console.log(`  ✅ ${CATEGORIES.length} categories`);

  // ─── 6. Brands ───
  const brandMap: Record<string, string> = {};
  for (const brand of BRANDS) {
    const b = await prisma.brand.create({ data: brand });
    brandMap[brand.name] = b.id;
  }
  console.log(`  ✅ ${BRANDS.length} brands`);

  // ─── 7. Suppliers ───
  const supplierIds: string[] = [];
  for (const sup of SUPPLIERS) {
    const s = await prisma.supplier.create({ data: sup });
    supplierIds.push(s.id);
  }
  console.log(`  ✅ ${SUPPLIERS.length} suppliers`);

  // ─── 8. Clients ───
  const clientIds: string[] = [];
  for (const client of CLIENTS) {
    const c = await prisma.client.create({ data: client });
    clientIds.push(c.id);
  }
  console.log(`  ✅ ${CLIENTS.length} clients`);

  // ─── 9. Products ───
  const categoryBySku = (sku: string): string => {
    if (sku.includes('-H-')) return categoryMap['Hombre'];
    if (sku.includes('-M-')) return categoryMap['Mujer'];
    if (sku.includes('-N-')) return categoryMap['Niños'];
    if (sku.includes('-A-')) return categoryMap['Accesorios'];
    if (sku.includes('-C-')) return categoryMap['Calzado'];
    return categoryMap['Hombre'];
  };

  const brandBySku = (sku: string): string => {
    const brandNames = Object.keys(brandMap);
    const hash = sku.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    return brandMap[brandNames[hash % brandNames.length]];
  };

  const unitId = await prisma.unit.findUnique({ where: { name: 'Unit' } });

  const productIds: string[] = [];
  for (const prod of PRODUCTS) {
    const p = await prisma.product.create({
      data: {
        name: prod.name,
        sku: prod.sku,
        barcode: prod.barcode,
        description: prod.description,
        cost: prod.cost,
        price: prod.price,
        minStock: prod.minStock,
        stock: prod.stock,
        categoryId: categoryBySku(prod.sku),
        brandId: brandBySku(prod.sku),
        unitId: unitId!.id,
      },
    });
    productIds.push(p.id);
  }
  console.log(`  ✅ ${PRODUCTS.length} products`);

  // ─── 10. Admin user for inventory movements ───
  const adminUser = await prisma.user.findUnique({
    where: { email: 'admin@modaexpress.com' },
  });

  // ─── 11. Purchases (sample) ───
  const purchaseIds: string[] = [];
  for (let i = 0; i < 12; i++) {
    const itemProductIds = Array.from({ length: randomInt(2, 5) }, () =>
      randomItem(productIds),
    );
    const items = itemProductIds.map((pid) => ({
      productId: pid,
      quantity: randomInt(5, 30),
      unitCost: randomInt(2000, 15000),
    }));
    const total = items.reduce(
      (sum, item) => sum + item.quantity * item.unitCost,
      0,
    );
    const status =
      i < 8 ? ('CONFIRMED' as PurchaseStatus) : ('DRAFT' as PurchaseStatus);

    const purchase = await prisma.purchase.create({
      data: {
        reference: `COMP-${String(2024000 + i).padStart(7, '0')}`,
        supplierId: randomItem(supplierIds),
        status,
        total,
        notes: `Compra proveedor #${i + 1}`,
        items: { create: items },
      },
    });
    purchaseIds.push(purchase.id);
  }
  console.log(`  ✅ 12 purchases`);

  // ─── 12. Sales (sample) ───
  const saleIds: string[] = [];
  for (let i = 0; i < 20; i++) {
    const itemProductIds = Array.from({ length: randomInt(1, 4) }, () =>
      randomItem(productIds),
    );
    const items = itemProductIds.map((pid) => ({
      productId: pid,
      quantity: randomInt(1, 5),
      unitPrice: randomInt(5000, 35000),
    }));
    const total = items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    const paymentType =
      i < 14 ? ('CASH' as PaymentType) : ('CREDIT' as PaymentType);
    const status =
      i < 16 ? ('CONFIRMED' as SaleStatus) : ('DRAFT' as SaleStatus);
    const clientId =
      paymentType === 'CREDIT' ? randomItem(clientIds) : undefined;

    const sale = await prisma.sale.create({
      data: {
        reference: `VENTA-${String(2024000 + i).padStart(7, '0')}`,
        clientId,
        paymentType,
        status,
        total,
        notes:
          paymentType === 'CREDIT' ? 'Venta a crédito' : 'Venta al contado',
        items: { create: items },
      },
    });
    saleIds.push(sale.id);
  }
  console.log(`  ✅ 20 sales`);

  // ─── 13. Inventory Movements ───
  const movementTypes: MovementType[] = [
    'INCOME',
    'EXPENSE',
    'ADJUSTMENT',
    'LOSS',
  ];
  for (let i = 0; i < 30; i++) {
    const type = randomItem(movementTypes);
    await prisma.inventoryMovement.create({
      data: {
        productId: randomItem(productIds),
        type,
        quantity: randomInt(1, 20),
        reference:
          type === 'INCOME'
            ? `Compra #${randomInt(1, 12)}`
            : type === 'EXPENSE'
              ? `Venta #${randomInt(1, 20)}`
              : `Ajuste manual #${i + 1}`,
        notes: `Movimiento automático ${type.toLowerCase()}`,
        userId: adminUser!.id,
      },
    });
  }
  console.log(`  ✅ 30 inventory movements`);

  // ─── 14. Returns (sample) ───
  for (let i = 0; i < 3; i++) {
    const entityType = i < 2 ? ('SALE' as const) : ('PURCHASE' as const);
    const entityId =
      entityType === 'SALE' ? randomItem(saleIds) : randomItem(purchaseIds);

    await prisma.return.create({
      data: {
        entityType,
        entityId,
        reason:
          entityType === 'SALE'
            ? 'Cliente devolvió talla incorrecta'
            : 'Proveedor envió mercadería defectuosa',
        items: {
          create: [
            { productId: randomItem(productIds), quantity: randomInt(1, 3) },
          ],
        },
      },
    });
  }
  console.log(`  ✅ 3 returns`);

  console.log('\n🎉 Clothing business seeded successfully!');
  console.log('   Admin: admin@modaexpress.com / admin123');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
