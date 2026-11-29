import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/lib/repository/prisma.service';
import { SessionEntity } from 'src/session/domain/entities/session.entity';
import { SessionPort } from 'src/session/domain/ports/session.port';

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

  async findSessionByUser(userId: string) {
    try {
      const session = await this.prisma.session.where({ userId }).all();
      return this.mapToEntity(session);
    } catch (error: any) {
      console.log(error);
      throw new BadRequestException('Error finding session');
    }
  }
}
