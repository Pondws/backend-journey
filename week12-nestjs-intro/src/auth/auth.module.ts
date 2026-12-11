import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Env } from "../config/env.schema"

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        secret: config.get("JWT_SECRET", { infer: true }),
        signOptions: { expiresIn: "15m", algorithm: "HS256" },
        verifyOptions: { algorithms: ["HS256"] }
      })
    })
  ],
  providers: [AuthService],
  controllers: [AuthController],
  exports: [JwtModule]
})

export class AuthModule { }
