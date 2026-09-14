import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  PERMISSION_KEY,
  RequiredPermission,
} from '../decorators/permissions.decorator';
import { CurrentUserPayload } from '../dto/create-auth.dto';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<RequiredPermission>(
      PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!required) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      user: CurrentUserPayload;
    }>();

    const user = request.user;

    if (!user?.userId || !user.roleId) {
      throw new ForbiddenException('Access denied');
    }

    const permission = await this.prisma.permission.findUnique({
      where: {
        resource_action: {
          resource: required.resource,
          action: required.action,
        },
      },

      select: {
        id: true,
      },
    });

    if (!permission) {
      throw new ForbiddenException('Access denied');
    }

    /*
      1- User override
    */

    const userOverride = await this.prisma.userPermission.findUnique({
      where: {
        userId_permissionId: {
          userId: user.userId,
          permissionId: permission.id,
        },
      },

      select: {
        allowed: true,
      },
    });

    /*
      User override له الأولوية
    */
    if (userOverride) {
      if (!userOverride.allowed) {
        throw new ForbiddenException('Access denied');
      }

      return true;
    }

    /*
      2- Role Permission
    */

    const rolePermission = await this.prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId: user.roleId,
          permissionId: permission.id,
        },
      },

      select: {
        id: true,
      },
    });

    if (!rolePermission) {
      throw new ForbiddenException('Access denied');
    }

    return true;
  }
}
