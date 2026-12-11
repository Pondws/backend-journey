import { Body, Controller, HttpCode, Post, UseGuards, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { type Credentials, credentialsSchema } from './auth.schema';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/auth.types';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) { }

  @Post("register")
  register(@Body({ schema: credentialsSchema }) body: Credentials) {
    return this.auth.register(body)
  }

  @Post("login")
  @HttpCode(200)
  login(@Body({ schema: credentialsSchema}) body: Credentials) {
    return this.auth.login(body)
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id)
  }
}
