import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { Order } from './../src/orders/entities/order.entity.js';
import { ProductVariant } from './../src/products/entities/product-variant.entity.js';
import { User } from './../src/users/user.entity.js';
import { bearer } from './auth-helper.js';

describe('Admin orders (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let admin: string;
  let customer: string;
  let variant: ProductVariant;
  const email = `admin-orders-e2e-${Date.now()}@test.local`;

  const placeOrder = async (quantity: number) =>
    (
      await request(app.getHttpServer())
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${customer}`)
        .send({
          items: [{ variantId: variant.id, quantity }],
          shippingName: 'Khách E2E',
          shippingPhone: '0912345678',
          shippingAddress: '1 Test',
        })
        .expect(201)
    ).body as Order;

  const setStatus = (code: string, status: string) =>
    request(app.getHttpServer())
      .patch(`/api/v1/admin/orders/${code}/status`)
      .set('Authorization', admin)
      .send({ status });

  const stock = async () =>
    (
      await dataSource
        .getRepository(ProductVariant)
        .findOneByOrFail({ id: variant.id })
    ).stock;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
    dataSource = app.get(DataSource);
    admin = await bearer(app, 'admin');

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email, password: 'matkhau123', fullName: 'Khách E2E' });
    customer = res.body.accessToken;
    variant = await dataSource
      .getRepository(ProductVariant)
      .findOneByOrFail({ sku: 'XM-PB10K-BLK' }); // power bank, 80 in stock
  });

  afterAll(async () => {
    const user = await dataSource.getRepository(User).findOneBy({ email });
    if (user) {
      await dataSource.getRepository(Order).delete({ userId: user.id });
      await dataSource.getRepository(User).delete({ id: user.id });
    }
    await dataSource
      .getRepository(ProductVariant)
      .update({ id: variant.id }, { stock: variant.stock });
    await app.close();
  });

  it('a customer cannot use the admin order routes', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/admin/orders')
      .set('Authorization', `Bearer ${customer}`)
      .expect(403);
  });

  it('walks an order through its whole life cycle', async () => {
    const order = await placeOrder(1);

    for (const status of ['confirmed', 'shipping', 'completed']) {
      const res = await setStatus(order.code, status).expect(200);
      expect(res.body.status).toBe(status);
    }
    // completed is final
    await setStatus(order.code, 'cancelled').expect(409);
  });

  it('cannot skip a step', async () => {
    const order = await placeOrder(1);
    await setStatus(order.code, 'completed').expect(409);
  });

  it('cancelling a confirmed order gives the stock back', async () => {
    const before = await stock();
    const order = await placeOrder(3);
    await setStatus(order.code, 'confirmed').expect(200);
    expect(await stock()).toBe(before - 3);

    await setStatus(order.code, 'cancelled').expect(200);
    expect(await stock()).toBe(before);
  });

  it('lists orders filtered by status and searched by phone', async () => {
    const order = await placeOrder(1);

    const res = await request(app.getHttpServer())
      .get('/api/v1/admin/orders?status=pending&q=0912345678')
      .set('Authorization', admin)
      .expect(200);

    expect(res.body.items.map((o: Order) => o.code)).toContain(order.code);
    expect(res.body.items.every((o: Order) => o.status === 'pending')).toBe(
      true,
    );
    // The buyer is included, without the password hash
    expect(res.body.items[0].user.email).toBe(email);
    expect(res.body.items[0].user).not.toHaveProperty('passwordHash');
  });
});
