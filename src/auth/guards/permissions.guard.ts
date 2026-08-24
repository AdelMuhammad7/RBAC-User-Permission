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

    // لو الـ endpoint مش حاطط @RequirePermission، الـ JwtAuthGuard بس كافي
    if (!required) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      user: CurrentUserPayload;
    }>();

    const userId = request.user?.userId;

    if (!userId) {
      throw new ForbiddenException('Access denied');
    }

    const permission = await this.prisma.permission.findUnique({
      where: {
        resource_action: {
          resource: required.resource,
          action: required.action,
        },
      },
    });

    // الصلاحية دي مش متعرّفة في النظام أصلاً
    if (!permission) {
      throw new ForbiddenException('Access denied');
    }

    // 1. هل فيه override خاص باليوزر على الصلاحية دي؟
    const userOverride = await this.prisma.userPermission.findUnique({
      where: {
        userId_permissionId: { userId, permissionId: permission.id },
      },
    });

    if (userOverride) {
      // الـ override دايماً بيغلب - allow أو deny
      if (!userOverride.allowed) {
        throw new ForbiddenException('Access denied');
      }
      return true;
    }

    // 2. مفيش override -> نرجع لصلاحيات الـ Role
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { roleId: true },
    });

    if (!user) {
      throw new ForbiddenException('Access denied');
    }

    const rolePermission = await this.prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId: user.roleId,
          permissionId: permission.id,
        },
      },
    });

    if (!rolePermission) {
      throw new ForbiddenException('Access denied');
    }

    return true;
  }
}
