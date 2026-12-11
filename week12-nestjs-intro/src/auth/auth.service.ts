import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { Credentials } from './auth.schema';
import { hashPassword, verifyPassword } from './password';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register({ email, password }: Credentials ) {
    return this.prisma.user.create({
      data: {
        email,
        passwordHash: await hashPassword(password)
      },
      select: {
        id: true,
        email: true,
        role: true
      }
    })
  }
  
  async login({ email, password }: Credentials) {
    const user = await this.prisma.user.findUnique({
      where: { email }
    });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new UnauthorizedException("Invalid email or password")
    }
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      role: user.role
    })
    return { accessToken }
  }

  me(userId: number) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { 
        id: true,
        email: true,
        role: true
      }
    })
  }
}
