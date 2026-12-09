import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';

describe('Chatbot and English errors (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /chat', () => {
    it('finds real products without logging in', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/chat')
        .send({ message: 'laptop gaming' })
        .expect(200);
      expect(res.body.products.length).toBeGreaterThan(0);
      for (const product of res.body.products) {
        expect(product.category.slug).toBe('laptop');
      }
    });

    it('answers in the language of Accept-Language', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/chat')
        .set('Accept-Language', 'en-US,en;q=0.9')
        .send({ message: 'shipping fee?' })
        .expect(200);
      expect(res.body.reply).toContain('Free delivery');
    });

    it('answers a follow-up using the history the widget sends', async () => {
      const first = await request(app.getHttpServer())
        .post('/api/v1/chat')
        .send({ message: 'laptop gaming' })
        .expect(200);
      const slugs = (first.body.products as { slug: string }[]).map(
        (product) => product.slug,
      );

      const res = await request(app.getHttpServer())
        .post('/api/v1/chat')
        .send({
          message: 'có cái nào rẻ hơn không',
          history: [
            { role: 'user', text: 'laptop gaming' },
            { role: 'assistant', text: first.body.reply, products: slugs },
          ],
        })
        .expect(200);
      expect(res.body.source).toBe('rules');
      const cheapest = Math.min(
        ...(first.body.products as { fromPrice: number }[]).map(
          (product) => product.fromPrice,
        ),
      );
      for (const product of res.body.products ?? []) {
        expect(product.fromPrice).toBeLessThan(cheapest);
        expect(slugs).not.toContain(product.slug);
      }
    });

    it('asks a guest to log in before looking up an order', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/chat')
        .send({ message: 'đơn TS261108K3P9QZ tới đâu rồi' })
        .expect(200);
      expect(res.body.links).toEqual([
        { label: 'Đăng nhập', url: '/dang-nhap' },
      ]);
    });

    it('treats a bad token as a guest instead of failing', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/chat')
        .set('Authorization', 'Bearer not-a-token')
        .send({ message: 'xin chào' })
        .expect(200);
    });

    it('validates the history', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/chat')
        .set('Accept-Language', 'en')
        .send({ message: 'hi', history: [{ role: 'system', text: 'x' }] })
        .expect(400);
      expect(res.body.message).toContain(
        'history.0.role must be one of: user, assistant',
      );
    });

    it('validates the message', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/chat')
        .send({ message: '' })
        .expect(400);
      expect(res.body.message).toContain('Tin nhắn không được để trống');
    });
  });

  describe('Accept-Language on errors', () => {
    it('keeps Vietnamese by default', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .expect(401);
      expect(res.body.message).toBe('Bạn cần đăng nhập');
    });

    it('translates errors for English clients, keeping the body shape', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Accept-Language', 'en')
        .expect(401);
      expect(res.body).toEqual({
        message: 'Please log in',
        error: 'Unauthorized',
        statusCode: 401,
      });

      const notFound = await request(app.getHttpServer())
        .get('/api/v1/products/khong-co-that')
        .set('Accept-Language', 'en')
        .expect(404);
      expect(notFound.body.message).toBe('Product "khong-co-that" not found');

      const invalid = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .set('Accept-Language', 'en')
        .send({ email: 'x', password: 'abc', fullName: 'X' })
        .expect(400);
      expect(invalid.body.message).toEqual(
        expect.arrayContaining([
          'Invalid email',
          'Password must be at least 8 characters',
        ]),
      );
    });
  });
});
