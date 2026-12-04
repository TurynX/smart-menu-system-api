import { BadRequestException, Injectable } from '@nestjs/common';
import { AuthPort } from '../../domain/ports/auth.port';
import argon2 from 'argon2';
import { JwtService } from '@nestjs/jwt';
import { SessionPort } from 'src/session/domain/ports/session.port';

@Injectable()
export class LoginUserUsecase {
  constructor(
    private readonly authPort: AuthPort,
    private readonly sessionPort: SessionPort,
    private readonly jwt: JwtService,
  ) {}

  async execute(name: string, password: string) {
    const rawUser = await this.authPort.findUser(undefined, name);
    if (!rawUser) {
      throw new BadRequestException('Invalid credentials');
    }

    const compare = await argon2.verify(rawUser.password, password);
    if (!compare) {
      throw new BadRequestException('Invalid credentials');
    }

    const { password: _password, ...user } = rawUser;

    const session = await this.sessionPort.createSession(rawUser.id);

    if (!session) {
      throw new BadRequestException('Session creation failed');
    }

    const payload = {
      sub: rawUser.id,
      role: rawUser.role,
    };

    const token = await this.jwt.signAsync(payload);

    return { user, session, token };
  }
}
