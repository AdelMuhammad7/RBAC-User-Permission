import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

const saltOrRounds = 10;

// الأفضل تحطهم في .env مش هنا مباشرة
const ACCESS_TOKEN_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_TOKEN_SECRET = process.env.JWT_REFRESH_SECRET;

if (!ACCESS_TOKEN_SECRET || !REFRESH_TOKEN_SECRET) {
  throw new Error('JWT secrets are not configured');
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  // Helper: بيولّد الاتنين توكن مع بعض
  private async generateTokens(payload: {
    sub: string;
    email?: string;
    roleId?: string;
  }) {
    const accessToken = await this.jwtService.signAsync(
      { sub: payload.sub, email: payload.email, roleId: payload.roleId },
      { secret: ACCESS_TOKEN_SECRET, expiresIn: '10m' },
    );

    const refreshToken = await this.jwtService.signAsync(
      { sub: payload.sub },
      { secret: REFRESH_TOKEN_SECRET, expiresIn: '7d' },
    );

    return { accessToken, refreshToken };
  }

  private async saveRefreshTokenHash(userId: string, refreshToken: string) {
    const refreshTokenHash = await bcrypt.hash(refreshToken, saltOrRounds);
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: refreshTokenHash },
    });
  }

  // sign in
  async signIn(createAuthDto: CreateAuthDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: createAuthDto.email },
      select: {
        id: true,
        username: true,
        email: true,
        password: true,
        roleId: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(createAuthDto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const { accessToken, refreshToken } = await this.generateTokens({
      sub: user.id,
      email: user.email,
      roleId: user.roleId,
    });

    await this.saveRefreshTokenHash(user.id, refreshToken);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userWithoutPassword } = user;

    return {
      message: 'user login successfully',
      data: {
        user: userWithoutPassword,
        accessToken,
        refreshToken, // الكنترولر هو اللي هياخده ويحطه في الكوكي ويشيله من الـ response
      },
    };
  }

  // refresh token
  async refreshToken(oldRefreshToken: string) {
    if (!oldRefreshToken) {
      throw new UnauthorizedException('Refresh token missing');
    }

    let payload: { sub: string };

    try {
      payload = await this.jwtService.verifyAsync(oldRefreshToken, {
        secret: REFRESH_TOKEN_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        roleId: true,
        refreshToken: true,
      },
    });

    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const isMatch = await bcrypt.compare(oldRefreshToken, user.refreshToken);
    if (!isMatch) {
      // توكن متسرق محتمل: نمسح التوكن المخزن كإجراء أمان
      await this.prisma.user.update({
        where: { id: user.id },
        data: { refreshToken: null },
      });
      throw new UnauthorizedException('Invalid refresh token');
    }

    // rotation: توكنين جداد بدل القديمين
    const { accessToken, refreshToken: newRefreshToken } =
      await this.generateTokens({
        sub: user.id,
        email: user.email,
        roleId: user.roleId,
      });

    await this.saveRefreshTokenHash(user.id, newRefreshToken);

    return {
      message: 'token refreshed successfully',
      data: {
        user: {
          id: user.id,
          email: user.email,
          roleId: user.roleId,
        },
        accessToken,
        refreshToken: newRefreshToken,
      },
    };
  }

  // log out
  async logout(refreshToken: string) {
    if (!refreshToken) {
      return { message: 'logged out successfully' };
    }

    let payload: { sub: string };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: REFRESH_TOKEN_SECRET,
      });
    } catch {
      // حتى لو التوكن منتهي أو غلط، منسيبش رسالة تفرق حاجة
      return { message: 'logged out successfully' };
    }

    await this.prisma.user.update({
      where: { id: payload.sub },
      data: { refreshToken: null },
    });

    return { message: 'logged out successfully' };
  }

  // get me
  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },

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
      throw new UnauthorizedException('User not found');
    }

    // Permissions الموروثة من الـ Role
    const rolePermissions = user.role.permissions.map(
      (item) => item.permission,
    );

    /*
     * نحسب الـ Effective Permissions
     *
     * Role Permissions
     *       +
     * User Overrides
     *       =
     * Effective Permissions
     */

    const effectivePermissions = new Map(
      rolePermissions.map((permission) => [permission.id, permission]),
    );

    for (const override of user.permissionOverrides) {
      if (override.allowed) {
        // allowed = true
        // ضيف الصلاحية أو خليك محتفظ بيها
        effectivePermissions.set(override.permission.id, override.permission);
      } else {
        // allowed = false
        // شيل الصلاحية
        effectivePermissions.delete(override.permission.id);
      }
    }

    return {
      status: 200,
      message: 'Current user retrieved successfully',

      data: {
        id: user.id,
        username: user.username,
        email: user.email,

        role: {
          id: user.role.id,
          name: user.role.name,
          isProtected: user.role.isProtected,
        },

        permissions: Array.from(effectivePermissions.values()),

        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }
}
