import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

const saltOrRounds = 10;

// الأفضل تحطهم في .env مش هنا مباشرة
const ACCESS_TOKEN_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_TOKEN_SECRET = process.env.JWT_REFRESH_SECRET;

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
        refreshToken,
      },
    };
  }

  // refresh token
  async refreshToken(oldRefreshToken: string) {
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
      // ممكن كمان تعتبر ده "توكن متسرق" وتمسح الـ refreshToken من الداتابيز كإجراء أمان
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
        accessToken,
        refreshToken: newRefreshToken, // مهم! لازم يترجع عشان العميل يخزنه بدل القديم
      },
    };
  }

  // log out
  async logout(refreshToken: string) {
    let payload: { sub: string };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: REFRESH_TOKEN_SECRET,
      });
    } catch {
      // حتى لو التوكن منتهي أو غلط، منسيبش رسالة تفرق حاجة
      // ده مش login screen، فمعلومة إضافية مالهاش لازمة
      return { message: 'logged out successfully' };
    }

    await this.prisma.user.update({
      where: { id: payload.sub },
      data: { refreshToken: null },
    });

    return { message: 'logged out successfully' };
  }
}
