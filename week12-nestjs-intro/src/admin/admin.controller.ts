import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { PrismaService } from '../prisma/prisma.service';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
export class AdminController {
  constructor(private readonly prisma: PrismaService) { }

  @Get("stats")
  async stats() {
    const [users, notes, doneNotes] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.note.count(),
      this.prisma.note.count({ where: { done: true } })
    ])
    return { users, notes, doneNotes } 
  }
}
