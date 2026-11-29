import { Module } from '@nestjs/common';
import { SessionRepository } from './infrastructure/repositories/session.repository';
import { SessionPort } from './domain/ports/session.port';
import { PrismaService } from 'src/lib/repository/prisma.service';

@Module({
  providers: [
    PrismaService,
    { useClass: SessionRepository, provide: SessionPort },
  ],
  exports: [SessionPort],
})
export class SessionModule {}
