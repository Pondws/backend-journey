import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { envSchema } from "./config/env.schema";
import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from "./prisma/prisma.module";
import { NotesModule } from './notes/notes.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (env) => envSchema.parse(env)
    }),
    PrismaModule,
    NotesModule,
  ],
})
export class AppModule {}
