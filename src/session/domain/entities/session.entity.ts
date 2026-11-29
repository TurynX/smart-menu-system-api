import { SessionStatus } from '../ports/session.port';

export class SessionEntity {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly status: SessionStatus,
  ) {}
}
