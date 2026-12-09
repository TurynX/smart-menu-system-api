import { INestApplication } from '@nestjs/common';
import request from 'supertest';

export const userData = {
  name: `user${Date.now()}`,
  password: '123456',
};

export async function generateUser(app: INestApplication) {
  await request(app.getHttpServer()).post('/auth/create-user').send(userData);

  const user = await request(app.getHttpServer())
    .post('/auth/login-user')
    .send(userData);

  return user.body.data;
}

export const productData = {
  name: `product${Date.now()}`,
  price: 10,
  type: 'food',
};
