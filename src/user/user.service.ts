import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';

const saltOrRounds = 10;

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  // =========================
  // CREATE USER
  // =========================
  async create(createUserDto: CreateUserDto) {
    const { username, email, password, roleId } = createUserDto;

    // 1. Check email
    const emailExist = await this.prisma.user.findUnique({
      where: { email },
    });

    if (emailExist) {
      throw new ConflictException('Email already exists');
    }

    // 2. Check role
    const roleExist = await this.prisma.role.findUnique({
      where: { id: roleId },
    });

    if (!roleExist) {
      throw new BadRequestException('Role not found');
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, saltOrRounds);

    // 4. Create user
    const user = await this.prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        roleId,
      },

      select: this.userSelect(),
    });

    return {
      status: 201,
      message: 'User created successfully',
      data: user,
    };
  }

  // =========================
  // GET ALL USERS
  // =========================
  async findAll() {
    const users = await this.prisma.user.findMany({
      select: this.userSelect(),

      orderBy: {
        createdAt: 'desc',
      },
    });

    return {
      status: 200,
      message: 'Users retrieved successfully',
      data: users,
    };
  }

  // =========================
  // GET ONE USER
  // =========================
  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },

      select: {
        id: true,
        username: true,
        email: true,

        role: {
          select: {
            id: true,
            name: true,
            isProtected: true,

            permissions: {
              select: {
                permission: {
                  select: {
                    id: true,
                    key: true,
                    name: true,
                    resource: true,
                    action: true,
                  },
                },
              },
            },
          },
        },

        permissionOverrides: {
          select: {
            id: true,
            allowed: true,

            permission: {
              select: {
                id: true,
                key: true,
                name: true,
                resource: true,
                action: true,
              },
            },
          },
        },

        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const rolePermissions = user.role.permissions.map(
      (item) => item.permission,
    );

    return {
      status: 200,
      message: 'User retrieved successfully',

      data: {
        id: user.id,
        username: user.username,
        email: user.email,

        role: {
          id: user.role.id,
          name: user.role.name,
          isProtected: user.role.isProtected,
        },

        rolePermissions,

        permissionOverrides: user.permissionOverrides,

        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }
  // =========================
  // UPDATE USER PERMISSION
  // =========================
  async updateUserPermissions(
    userId: string,
    permissions: {
      permissionId: string;
      allowed: boolean;
    }[],
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },

      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const permissionIds = permissions.map((item) => item.permissionId);

    const existingPermissions = await this.prisma.permission.findMany({
      where: {
        id: {
          in: permissionIds,
        },
      },
    });

    if (existingPermissions.length !== permissionIds.length) {
      throw new NotFoundException('One or more permissions not found');
    }

    const rolePermissionIds = new Set(
      user.role.permissions.map((item) => item.permissionId),
    );

    await this.prisma.$transaction(
      permissions.map((item) => {
        const inheritedFromRole = rolePermissionIds.has(item.permissionId);

        // لو اختيار المستخدم نفس صلاحية الـ role
        // احذف الـ override لو موجود
        if (item.allowed === inheritedFromRole) {
          return this.prisma.userPermission.deleteMany({
            where: {
              userId,
              permissionId: item.permissionId,
            },
          });
        }

        // غير كده يبقى override حقيقي
        return this.prisma.userPermission.upsert({
          where: {
            userId_permissionId: {
              userId,
              permissionId: item.permissionId,
            },
          },

          update: {
            allowed: item.allowed,
          },

          create: {
            userId,
            permissionId: item.permissionId,
            allowed: item.allowed,
          },
        });
      }),
    );

    const updatedOverrides = await this.prisma.userPermission.findMany({
      where: {
        userId,
      },

      include: {
        permission: true,
      },
    });

    return {
      status: 200,
      message: 'User permissions updated successfully',
      data: updatedOverrides,
    };
  }

  // =========================
  // UPDATE USER
  // =========================
  async update(id: string, updateUserDto: UpdateUserDto) {
    // 1. Check user
    const userExist = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!userExist) {
      throw new NotFoundException('User not found');
    }

    // 2. If email changed, check duplicate
    if (updateUserDto.email && updateUserDto.email !== userExist.email) {
      const emailExist = await this.prisma.user.findUnique({
        where: {
          email: updateUserDto.email,
        },
      });

      if (emailExist) {
        throw new ConflictException('Email already exists');
      }
    }

    // 3. If role changed, check role exists
    if (updateUserDto.roleId) {
      const roleExist = await this.prisma.role.findUnique({
        where: {
          id: updateUserDto.roleId,
        },
      });

      if (!roleExist) {
        throw new BadRequestException('Role not found');
      }
    }

    // 4. Hash password if changed
    let hashedPassword: string | undefined;

    if (updateUserDto.password) {
      hashedPassword = await bcrypt.hash(updateUserDto.password, saltOrRounds);
    }

    // 5. Update
    const updatedUser = await this.prisma.user.update({
      where: { id },

      data: {
        username: updateUserDto.username,
        email: updateUserDto.email,
        roleId: updateUserDto.roleId,

        ...(hashedPassword && {
          password: hashedPassword,
        }),
      },

      select: this.userSelect(),
    });

    return {
      status: 200,
      message: 'User updated successfully',
      data: updatedUser,
    };
  }

  // =========================
  // DELETE USER
  // =========================
  async remove(id: string) {
    const userExist = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!userExist) {
      throw new NotFoundException('User not found');
    }

    if (userExist.email == 'admin@gmail.com') {
      throw new NotFoundException('Admin can not be deleted');
    }
    await this.prisma.user.delete({
      where: { id },
    });

    return {
      status: 200,
      message: 'User deleted successfully',
    };
  }

  // =========================
  // REUSABLE SELECT
  // =========================
  private userSelect() {
    return {
      id: true,
      username: true,
      email: true,

      roleId: true,

      role: {
        select: {
          id: true,
          name: true,
          isProtected: true,
        },
      },

      createdAt: true,
      updatedAt: true,
    };
  }
}
