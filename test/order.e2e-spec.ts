import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from 'src/app.module';
import {
  clearDatabase,
  generateProduct,
} from './helpers/data-generator.helper';
import request from 'supertest';

describe('OrderController (e2e)', () => {
  let app: INestApplication;
  let userData: any;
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

    await clearDatabase();

    const data = await generateProduct(app);
    userData = data.userData;
    product = data.product;
  });

  it('should create a order', async () => {
    const res = await request(app.getHttpServer())
      .post('/order')
      .set('Authorization', `Bearer ${userData.token}`)
      .send({
        sessionId: userData.session.id,
        products: [[`${product.id}`, 2]],
      })
      .expect(201);

    expect(res.body.message).toBe('Order created successfully');
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data).toHaveProperty('userId');
    expect(res.body.data).toHaveProperty('sessionId');
    expect(res.body.data).toHaveProperty('total');
    expect(res.body.data).toHaveProperty('status');
    expect(res.body.data).toHaveProperty('createdAt');
  });

  it('should return all orders', async () => {
    const res = await request(app.getHttpServer())
      .get('/order')
      .set('Authorization', `Bearer ${userData.token}`)
      .expect(200);
    expect(res.body.message).toBe('Orders retrieved successfully');
    expect(res.body.data[0]).toHaveProperty('id');
    expect(res.body.data[0]).toHaveProperty('userId');
    expect(res.body.data[0]).toHaveProperty('sessionId');
    expect(res.body.data[0]).toHaveProperty('total');
    expect(res.body.data[0]).toHaveProperty('status');
    expect(res.body.data[0]).toHaveProperty('createdAt');
  });
});
