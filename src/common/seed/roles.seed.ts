import { PrismaClient } from '@prisma/client';

export async function seedRoles(prisma: PrismaClient) {
  // 1) هات كل الـ permissions اللي اتزرعت قبل كده
  const allPermissions = await prisma.permission.findMany();

  // 2) اعمل ADMIN role (لو مش موجود) وحطله isProtected
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: {
      name: 'ADMIN',
      isProtected: true, // منعاً لحذفه أو تعديله بالغلط
    },
  });

  // 3) اربط الـ ADMIN بكل الـ permissions
  for (const permission of allPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: permission.id,
      },
    });
  }

  console.log(`✅ ADMIN role linked to ${allPermissions.length} permissions`);
}
