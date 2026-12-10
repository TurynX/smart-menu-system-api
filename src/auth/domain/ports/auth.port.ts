import { UserEntity } from '../entities/auth.entity';

export abstract class AuthPort {
  abstract createUser(name: string, password: string): Promise<UserEntity>;
  abstract findUserById(id: string): Promise<UserEntity>;
  abstract findUserByName(name: string): Promise<UserEntity | null>;
}
