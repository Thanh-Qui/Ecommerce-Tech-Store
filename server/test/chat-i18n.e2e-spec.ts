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
