import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CreateUserUseCase } from '../../application/use-cases/create-user.use-case';
import { CreateUserDto } from '../dtos/auth.dto';
import { LoginUserUsecase } from 'src/auth/application/use-cases/login-user.use-case';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly loginUserUseCase: LoginUserUsecase,
  ) {}

  @Post('create-user')
  @HttpCode(HttpStatus.CREATED)
  async createUser(@Body() body: CreateUserDto) {
    const result = await this.createUserUseCase.execute(
      body.name,
      body.password,
    );
    return { message: 'User created successfully', data: result };
  }

  @Post('login-user')
  @HttpCode(HttpStatus.OK)
  async loginUser(@Body() body: CreateUserDto) {
    const result = await this.loginUserUseCase.execute(
      body.name,
      body.password,
    );

    return { message: 'User logged in successfully', data: result };
  }
}
