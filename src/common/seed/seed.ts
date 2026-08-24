import { PrismaClient } from '@prisma/client';
import { makePermissions } from './permissions.seed';
import { seedRoles } from './roles.seed';

const prisma = new PrismaClient();

async function seedPermissions() {
  const permissions = makePermissions();

  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: {
        resource_action: {
          resource: permission.resource,
          action: permission.action,
        },
      },
      update: {},
      create: permission,
    });
  }

  console.log(`✅ Seeded ${permissions.length} permissions`);
}

async function main() {
  await seedPermissions();
  await seedRoles(prisma);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
