import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateRolePermissionDto } from './dto/create-role-permission.dto';
import { UpdateRolePermissionDto } from './dto/update-role-permission.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class RolePermissionService {
  constructor(private prisma: PrismaService) {}

  async create(createRolePermissionDto: CreateRolePermissionDto) {
    const { roleId, permissionIds } = createRolePermissionDto;

    // تأكد إن الـ role موجود
    const roleExist = await this.prisma.role.findFirst({
      where: { id: roleId },
    });
    if (!roleExist) {
      throw new NotFoundException('not found this role');
    }

    // تأكد إن كل الـ permissions اللي جاية موجودة فعلاً
    const permissionsExist = await this.prisma.permission.findMany({
      where: { id: { in: permissionIds } },
    });
    if (permissionsExist.length !== permissionIds.length) {
      throw new NotFoundException('one or more permissions not found');
    }

    // نفذ الحذف والإضافة جوه transaction واحدة عشان الأمان
    const result = await this.prisma.$transaction(async (tx) => {
      // امسح كل الـ permissions القديمة المرتبطة بالرول ده
      await tx.rolePermission.deleteMany({
        where: { roleId },
      });

      // لو مفيش permissions مختارة أصلاً، وقف هنا (الرول بقى من غير صلاحيات)
      if (permissionIds.length === 0) {
        return [];
      }

      // اعمل create للـ permissions الجديدة كلها مرة واحدة
      await tx.rolePermission.createMany({
        data: permissionIds.map((permissionId) => ({
          roleId,
          permissionId,
        })),
      });

      return tx.rolePermission.findMany({
        where: { roleId },
        include: { permission: true },
      });
    });

    return {
      message: 'permissions assigned successfully to this role',
      data: result,
    };
  }

  async findAll() {
    const rolePermissions = await this.prisma.rolePermission.findMany({
      where: {
        role: {
          name: 'ADMIN',
        },
      },
      select: {
        role: true,
        permission: true,
      },
    });

    return {
      message: 'success',
      data: rolePermissions,
      length: rolePermissions?.length,
    };
  }

  findOne(id: number) {
    return `This action returns a #${id} rolePermission`;
  }

  update(id: number, updateRolePermissionDto: UpdateRolePermissionDto) {
    return `This action updates a #${id} rolePermission`;
  }

  remove(id: number) {
    return `This action removes a #${id} rolePermission`;
  }
}
