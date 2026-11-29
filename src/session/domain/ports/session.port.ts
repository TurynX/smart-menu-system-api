import { SessionEntity } from '../entities/session.entity';

export const enum SessionStatus {
  YES = 'yes',
  NO = 'no',
}

export abstract class SessionPort {
  abstract createSession(userId: string): Promise<SessionEntity>;
  abstract findSessionById(sessionId: string): Promise<SessionEntity>;
  abstract findSessionByUser(userId: string): Promise<SessionEntity>;
  abstract updateSession(
    sessionId: string,
    status: SessionStatus,
  ): Promise<SessionEntity>;
}
