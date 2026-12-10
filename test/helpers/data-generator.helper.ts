import { INestApplication } from '@nestjs/common';
import { db } from 'src/prisma/db';
import request from 'supertest';

export async function clearDatabase() {
  await db.orm.public.OrderItem.where({}).deleteAll();
  await db.orm.public.Order.where({}).deleteAll();
  await db.orm.public.Product.where({}).deleteAll();
  await db.orm.public.Session.where({}).deleteAll();
  await db.orm.public.User.where({}).deleteAll();
}

export const userData = {
  name: `usertest`,
  password: '123456',
};

export async function generateUser(app: INestApplication) {
  await request(app.getHttpServer()).post('/auth/create-user').send(userData);

  const user = await request(app.getHttpServer())
    .post('/auth/login-user')
    .send(userData);

  return user.body.data;
}

export async function changeRoleToAdmin(role: 'admin' | 'user') {
  await db.orm.public.User.where((p) => p.name.eq(userData.name)).update({
    role,
  });
}

export const productData = {
  name: `producttest`,
  price: 10,
  type: 'food',
};

export async function generateProduct(app: INestApplication) {
  const userData = await generateUser(app);

  const p = await db.orm.public.User.where((u) =>
    u.name.eq(userData.user.name),
  ).update({
    role: 'admin',
  });

  const res = await request(app.getHttpServer())
    .post('/product')
    .set('Authorization', `Bearer ${userData.token}`)
    .send(productData)
    .expect(201);

  return { product: res.body.data, userData };
}
