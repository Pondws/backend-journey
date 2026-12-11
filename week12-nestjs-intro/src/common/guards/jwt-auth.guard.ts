import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { AuthRequest, Role } from "../auth.types";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) { }

  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<AuthRequest>();
    const [schema, token] = req.headers.authorization?.split(" ") ?? [];
    if (schema !== "Bearer" || !token) throw new UnauthorizedException("Missing token")

    try {
      const payload = await this.jwt.verifyAsync<{ sub: number; role: Role }>(token);
      req.user = { 
        id: payload.sub,
        role: payload.role
      }
      return true
    } catch {
      throw new UnauthorizedException("Invalid token")
    }
  }
}