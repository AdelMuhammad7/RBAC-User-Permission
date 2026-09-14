import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class RoleService {
  constructor(private prisma: PrismaService) {}

  async create(createRoleDto: CreateRoleDto) {
    const roleExist = await this.prisma.role.findFirst({
      where: {
        name: createRoleDto.name,
      },
    });

    if (roleExist) {
      throw new BadRequestException('Role already exists');
    }

    const newRole = await this.prisma.role.create({
      data: {
        name: createRoleDto.name,
        isProtected: createRoleDto.isProtected || false,
      },
    });
    return {
      status: 201,
      message: 'Role created successfully',
      data: newRole,
    };
  }

  async findAll() {
    const roles = await this.prisma.role.findMany();
    return {
      status: 200,
      message: 'Roles retrieved successfully',
      data: roles,
    };
  }

  async findAllWithPermissions() {
    const roles = await this.prisma.role.findMany({
      select: {
        id: true,
        name: true,
        permissions: {
          select: {
            id: true,
            permission: true,
          },
        },
      },
    });
    return {
      status: 200,
      message: 'Roles retrieved successfully',
      data: roles,
    };
  }

  async findOne(id: string) {
    const roleExist = await this.prisma.role.findUnique({
      where: {
        id,
      },
    });
    if (!roleExist) {
      throw new BadRequestException('Id does not exist');
    }
    const role = await this.prisma.role.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        name: true,
        permissions: {
          select: {
            id: true,
            permission: {
              select: {
                id: true,
                name: true,
                key: true,
                resource: true,
              },
            },
          },
        },
      },
    });

    return {
      status: 200,
      message: 'Role retrieved successfully',
      data: role,
    };
  }

  async update(id: string, updateRoleDto: UpdateRoleDto) {
    const roleExist = await this.prisma.role.findUnique({
      where: {
        id,
      },
    });
    if (!roleExist) {
      throw new BadRequestException('Role does not exist');
    }
    if (roleExist.isProtected) {
      throw new BadRequestException('Cannot update a protected role');
    }
    const role = await this.prisma.role.update({
      where: {
        id,
      },
      data: updateRoleDto,
    });
    return {
      status: 200,
      message: 'Role updated successfully',
      data: role,
    };
  }

  // delete a role
  async remove(id: string) {
    const roleExist = await this.prisma.role.findUnique({
      where: {
        id,
      },
      include: {
        _count: {
          select: {
            users: true,
          },
        },
      },
    });

    if (!roleExist) {
      throw new BadRequestException('Role does not exist');
    }

    if (roleExist.isProtected) {
      throw new BadRequestException('Cannot delete a protected role');
    }

    if (roleExist._count.users > 0) {
      throw new BadRequestException(
        `Cannot delete this role because it is assigned to ${roleExist._count.users} user(s)`,
      );
    }

    await this.prisma.role.delete({
      where: {
        id,
      },
    });

    return {
      status: 200,
      message: 'Role removed successfully',
    };
  }
}
