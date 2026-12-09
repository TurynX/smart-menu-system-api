import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from 'src/app.module';
import { db } from 'src/prisma/db';
import {
  generateUser,
  productData,
  userData,
} from './helpers/data-generator.helper';
import request from 'supertest';
import { or } from '@prisma/orm-postgres/orm-client';

describe('ProductController e2e', () => {
  let app: INestApplication;
  let user: any;
  let product: any;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();

    await db.orm.public.Product.where((p) =>
      or(
        p.name.eq(productData.name),
        p.name.eq('Updated Product'),
        p.name.eq('Updated product'),
      ),
    ).deleteAll();

    await db.orm.public.Product.where({}).deleteAll();
    await db.orm.public.User.where({}).deleteAll();

    user = await generateUser(app);

    await db.orm.public.User.where({ name: userData.name }).update({
      role: 'admin',
    });
  });

  // Normal
  it('should create a new product /(POST)', async () => {
    const res = await request(app.getHttpServer())
      .post('/product')
      .set('Authorization', `Bearer ${user.token}`)
      .send(productData)
      .expect(201);

    expect(res.body).toHaveProperty('message', 'Product created successfully');
    expect(res.body.data).toMatchObject({
      name: productData.name,
      price: productData.price,
      type: productData.type,
    });
    expect(res.body.data).toHaveProperty('id');

    product = res.body.data;
  });

  it('should find products by query /(GET)', async () => {
    const res = await request(app.getHttpServer())
      .get('/product/search')
      .set('Authorization', `Bearer ${user.token}`)
      .query({ search: productData.name, category: productData.type })
      .expect(200);

    expect(res.body).toHaveProperty('message', 'Product found successfully');
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0]).toHaveProperty('id');
    expect(res.body.data[0]).toHaveProperty('name');
    expect(res.body.data[0]).toHaveProperty('price');
    expect(res.body.data[0]).toHaveProperty('type');
  });

  it('should find product by id /(GET)', async () => {
    const res = await request(app.getHttpServer())
      .get(`/product/${product.id}`)
      .set('Authorization', `Bearer ${user.token}`)
      .expect(200);

    expect(res.body).toHaveProperty('message', 'Product found successfully');
    expect(res.body.data).toHaveProperty('id', product.id);
    expect(res.body.data).toHaveProperty('name');
    expect(res.body.data).toHaveProperty('price');
    expect(res.body.data).toHaveProperty('type');

    product = res.body.data;
  });

  it('should find all products /(GET)', async () => {
    const res = await request(app.getHttpServer())
      .get('/product')
      .set('Authorization', `Bearer ${user.token}`)
      .expect(200);

    expect(res.body).toHaveProperty('message', 'Products found successfully');
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0]).toHaveProperty('id');
    expect(res.body.data[0]).toHaveProperty('name');
    expect(res.body.data[0]).toHaveProperty('price');
    expect(res.body.data[0]).toHaveProperty('type');
  });

  it('should update product /(PATCH)', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/product/${product.id}`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ name: 'Updated Product' })
      .expect(200);

    expect(res.body).toHaveProperty('message', 'Product updated successfully');
    expect(res.body.data).toHaveProperty('id', product.id);
    expect(res.body.data).toHaveProperty('name', 'Updated Product');
    expect(res.body.data).toHaveProperty('price');
    expect(res.body.data).toHaveProperty('type');
  });

  it('should delete product /(DELETE)', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/product/${product.id}`)
      .set('Authorization', `Bearer ${user.token}`)
      .expect(200);

    expect(res.body).toHaveProperty('message', 'Product deleted successfully');
  });

  // Empty list / Not Found
  it('should return empty list when no products exist /(GET)', async () => {
    const res = await request(app.getHttpServer())
      .get('/product')
      .set('Authorization', `Bearer ${user.token}`)
      .expect(200);

    expect(res.body.data).toEqual([]);
  });

  it('should return 404 when searching for a non-existent product /(GET)', async () => {
    const res = await request(app.getHttpServer())
      .get('/product/search')
      .set('Authorization', `Bearer ${user.token}`)
      .query({ search: 'non-existent' })
      .expect(404);

    expect(res.body).toHaveProperty('message');
  });

  it('should return 404 for a non-existent product by id /(GET)', async () => {
    const res = await request(app.getHttpServer())
      .get('/product/invalid-id')
      .set('Authorization', `Bearer ${user.token}`)
      .expect(404);

    expect(res.body).toHaveProperty('message', 'Product not found');
  });

  it('should return 404 when updating a non-existent product /(PATCH)', async () => {
    const res = await request(app.getHttpServer())
      .patch('/product/invalid-id')
      .set('Authorization', `Bearer ${user.token}`)
      .expect(404);

    expect(res.body).toHaveProperty('message', 'Product not found');
  });

  it('should return 404 when deleting a non-existent product /(DELETE)', async () => {
    const res = await request(app.getHttpServer())
      .delete('/product/invalid-id')
      .set('Authorization', `Bearer ${user.token}`)
      .expect(404);

    expect(res.body).toHaveProperty('message', 'Product not found');
  });

  // Forbidden
  it('should not create a product when not an admin /(POST)', async () => {
    await db.orm.public.User.where({ name: userData.name }).update({
      role: 'user',
    });

    const res = await request(app.getHttpServer())
      .post('/product')
      .set('Authorization', `Bearer ${user.token}`)
      .send(productData)
      .expect(403);

    expect(res.body).toHaveProperty(
      'message',
      'You are not authorized to create a product',
    );
  });

  it('should not update a product when not an admin /(PATCH)', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/product/${product.id}`)
      .set('Authorization', `Bearer ${user.token}`)
      .send(productData)
      .expect(403);

    expect(res.body).toHaveProperty(
      'message',
      'You are not authorized to update a product',
    );
  });

  it('should not delete a product when not an admin /(DELETE)', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/product/${product.id}`)
      .set('Authorization', `Bearer ${user.token}`)
      .expect(403);

    expect(res.body).toHaveProperty(
      'message',
      'You are not authorized to delete a product',
    );
  });

  afterAll(async () => {
    await db.close();
    await app.close();
  });
});
