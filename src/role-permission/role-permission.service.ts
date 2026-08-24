import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateRolePermissionDto } from './dto/create-role-permission.dto';
import { UpdateRolePermissionDto } from './dto/update-role-permission.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class RolePermissionService {
  constructor(private prisma: PrismaService) {}

  async create(createRolePermissionDto: CreateRolePermissionDto) {
    const roleExist = await this.prisma.role.findFirst({
      where: {
        id: createRolePermissionDto.roleId,
      },
    });
    if (!roleExist) {
      throw new NotFoundException('not found this role');
    }

    const permissionExist = await this.prisma.permission.findFirst({
      where: {
        id: createRolePermissionDto.permissionId,
      },
    });
    if (!permissionExist) {
      throw new NotFoundException('not found this permission');
    }

    const rolePermissions = await this.prisma.rolePermission.createMany({
      data: createRolePermissionDto,
    });
    return {
      message: 'permissions assigned successfully to this role',
      data: rolePermissions,
    };
  }

  findAll() {
    return `This action returns all rolePermission`;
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
