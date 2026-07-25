import { PrismaClient, UnitType } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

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

async function main() {
  console.log('🌱 Seeding database...');

  // Seed roles
  for (const role of ROLES) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { permissions: role.permissions },
      create: role,
    });
  }
  console.log(`  ✅ ${ROLES.length} roles seeded`);

  // Seed units
  for (const unit of UNITS) {
    await prisma.unit.upsert({
      where: { name: unit.name },
      update: {},
      create: {
        ...unit,
        isDefault: true,
      },
    });
  }
  console.log(`  ✅ ${UNITS.length} units seeded`);

  // Seed default business config
  await prisma.businessConfig.create({
    data: {
      businessName: 'My Business',
      taxConfig: { rates: [], includedInPrice: false },
      currency: { code: 'USD', symbol: '$' },
      fiscalData: {},
    },
  });
  console.log('  ✅ Business config seeded');

  // Seed default admin user
  const adminRole = await prisma.role.findUnique({ where: { name: 'Admin' } });
  if (adminRole) {
    const hashedPassword = await bcrypt.hash('admin123', 12);
    await prisma.user.upsert({
      where: { email: 'admin@inventario.com' },
      update: {},
      create: {
        name: 'Admin',
        email: 'admin@inventario.com',
        password: hashedPassword,
        roleId: adminRole.id,
        active: true,
      },
    });
    console.log('  ✅ Admin user seeded (admin@inventario.com)');
  }

  console.log('🎉 Seeding complete!');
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
