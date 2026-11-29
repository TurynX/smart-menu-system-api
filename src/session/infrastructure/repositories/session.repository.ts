import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/lib/repository/prisma.service';
import { SessionEntity } from 'src/session/domain/entities/session.entity';
import {
  SessionPort,
  SessionStatus,
} from 'src/session/domain/ports/session.port';

@Injectable()
export class SessionRepository implements SessionPort {
  constructor(private readonly prisma: PrismaService) {}

  private mapToEntity(session: any) {
    return new SessionEntity(session.id, session.userId, session.active);
  }
  async createSession(userId: string) {
    try {
      const session = await this.prisma.session.create({ userId });
      return this.mapToEntity(session);
    } catch (error: any) {
      console.log(error);
      throw new BadRequestException('Error creating session');
    }
  }

  async findSessionById(sessionId: string) {
    try {
      const session = await this.prisma.session
        .where({ id: sessionId })
        .firstOrThrow();
      return this.mapToEntity(session);
    } catch (error: any) {
      if (error.code === 'RUNTIME.NO_ROWS')
        throw new NotFoundException('Session not found');

      console.log(error);
      throw new BadRequestException('Error finding session');
    }
  }

  async findSessionByUser(userId: string) {
    try {
      const session = await this.prisma.session.where({ userId }).all();
      return this.mapToEntity(session);
    } catch (error: any) {
      console.log(error);
      throw new BadRequestException('Error finding session');
    }
  }

  async updateSession(sessionId: string, status: SessionStatus) {
    const session = await this.prisma.session
      .where({ id: sessionId })
      .update({ active: status });

    if (!session) {
      throw new BadRequestException('Session not found');
    }
    return this.mapToEntity(session);
  }
}
