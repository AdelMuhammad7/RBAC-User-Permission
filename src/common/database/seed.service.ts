import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { seedRoles } from '../seed/roles.seed';
import { makePermissions } from '../seed/permissions.seed';

const saltOrRounds = 10;

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(private prisma: PrismaService) {}

  async onModuleInit() {
    if (process.env.NODE_ENV === 'production') {
      return;
    }

    await this.seedPermissions();
    const adminRole = await this.seedAdminRole();
    await seedRoles(this.prisma); // بتزرع باقي الـ roles وربطها بالـ permissions
    await this.seedAdminUser(adminRole.id);
  }

  private async seedPermissions() {
    const permissions = makePermissions();
    for (const permission of permissions) {
      await this.prisma.permission.upsert({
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
    this.logger.log(`Seeded ${permissions.length} permissions`);
  }

  private async seedAdminRole() {
    return this.prisma.role.upsert({
      where: { name: 'ADMIN' },
      update: {},
      create: { name: 'ADMIN', isProtected: true },
    });
  }

  private async seedAdminUser(adminRoleId: string) {
    // الباسورد بييجي من .env بدل ما يبقى hardcoded في الكود
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ADMIN123';
    const hash = await bcrypt.hash(adminPassword, saltOrRounds);

    await this.prisma.user.upsert({
      where: { email: 'admin@gmail.com' },
      update: {},
      create: {
        username: 'ADMIN',
        email: 'admin@gmail.com',
        password: hash,
        roleId: adminRoleId,
      },
    });

    this.logger.log('Admin user ensured');
  }
}
