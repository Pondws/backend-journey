import { Module } from '@nestjs/common';
import { envSchema } from "./config/env.schema";
import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from "./prisma/prisma.module";
import { NotesModule } from './notes/notes.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (env) => envSchema.parse(env)
    }),
    PrismaModule,
    NotesModule,
    AuthModule,
    AdminModule,
  ],
})
export class AppModule {}
