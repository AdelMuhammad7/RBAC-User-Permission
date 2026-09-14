import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Res,
  Req,
  Get,
  UseGuards,
} from '@nestjs/common';
import type { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import type { CurrentUserPayload } from './dto/create-auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';

const REFRESH_COOKIE_NAME = 'refreshToken';
const REFRESH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 أيام بالمللي ثانية

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private setRefreshCookie(res: Response, token: string) {
    res.cookie(REFRESH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: REFRESH_COOKIE_MAX_AGE,
      path: '/api/v1/auth',
    });
  }

  private clearRefreshCookie(res: Response) {
    res.clearCookie(REFRESH_COOKIE_NAME, {
      path: '/api/v1/auth',
    });
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async signIn(
    @Body() createAuthDto: CreateAuthDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.signIn(createAuthDto);

    this.setRefreshCookie(res, result.data.refreshToken);

    return {
      message: result.message,
      data: {
        user: result.data.user,
        accessToken: result.data.accessToken,
      },
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refreshToken(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const oldRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    const result = await this.authService.refreshToken(oldRefreshToken);

    this.setRefreshCookie(res, result.data.refreshToken);

    return {
      message: result.message,
      data: {
        user: result.data.user,
        accessToken: result.data.accessToken,
      },
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    const result = await this.authService.logout(refreshToken);

    this.clearRefreshCookie(res);

    return result;
  }

  @Get('getMe')
  @UseGuards(JwtAuthGuard)
  async getMe(@CurrentUser() currentUser: CurrentUserPayload) {
    return this.authService.getMe(currentUser.userId);
  }
}
