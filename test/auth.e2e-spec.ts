import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { db } from 'src/prisma/db';
import { userData } from './helpers/data-generator.helper';

describe('AuthController (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );

    await app.init();
    await db.orm.public.User.where({ name: 'test' }).deleteAll();
  });

  it('should create a user /(POST)', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/create-user')
      .send(userData)
      .expect(201);
    expect(res.body.message).toBe('User created successfully');
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data).toHaveProperty('name');

    expect(res.body.data).toHaveProperty('role');
    expect(res.body.data).toHaveProperty('createdAt');
  });

  it('should not create a user with existing name /(POST)', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/create-user')
      .send(userData)
      .expect(409);
    expect(res.body.message).toBe('Name already exists');
  });

  it('should login a user /(POST)', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login-user')
      .send(userData)
      .expect(200);
    expect(res.body.message).toBe('User logged in successfully');
    expect(res.body.data).toHaveProperty('user');
    expect(res.body.data.user).toHaveProperty('id');
    expect(res.body.data.user).toHaveProperty('name');
    expect(res.body.data.user).toHaveProperty('role');
    expect(res.body.data.user).toHaveProperty('createdAt');
    expect(res.body.data).toHaveProperty('session');
    expect(res.body.data.session).toHaveProperty('id');
    expect(res.body.data.session).toHaveProperty('userId');
    expect(res.body.data.session).toHaveProperty('status');
    expect(res.body.data).toHaveProperty('token');
    expect(res.body.data.token).toBeTypeOf('string');
  });

  it('should not login a user with wrong password /(POST)', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login-user')
      .send({
        name: userData.name,
        password: 'wrongpassword',
      })
      .expect(400);
    expect(res.body.message).toBe('Invalid credentials');
  });

  afterAll(async () => {
    await db.close();
    await app.close();
  });
});
