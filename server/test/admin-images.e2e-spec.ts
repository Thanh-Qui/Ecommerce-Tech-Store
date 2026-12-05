import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { bearer } from './auth-helper.js';

// The smallest valid PNG (1x1 pixel). Its first bytes are the PNG "magic number".
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC',
  'base64',
);

describe('Admin images (e2e)', () => {
  let app: INestApplication<App>;
  let admin: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
    admin = await bearer(app, 'admin');
  });

  afterAll(async () => {
    await app.close();
  });

  it('uploads a PNG to product 1, then deletes it with its file', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/admin/products/1/images')
      .set('Authorization', admin)
      .attach('file', PNG, 'photo.png') // multipart/form-data, field "file"
      .expect(201);

    expect(res.body.url).toMatch(/^\/uploads\/products\/[0-9a-f-]{36}\.png$/);
    const onDisk = resolve('uploads', res.body.url.slice('/uploads/'.length));
    expect(existsSync(onDisk)).toBe(true);

    await request(app.getHttpServer())
      .delete(`/api/v1/admin/images/${res.body.id}`)
      .set('Authorization', admin)
      .expect(204);
    expect(existsSync(onDisk)).toBe(false);
  });

  it('rejects a text file renamed to .jpg (content is checked, not the name)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/admin/products/1/images')
      .set('Authorization', admin)
      .attach('file', Buffer.from('not an image'), {
        filename: 'photo.jpg',
        contentType: 'image/jpeg',
      })
      .expect(400);
    expect(res.body.message).toBe('Chỉ nhận ảnh JPG, PNG hoặc WebP');
  });

  it('rejects a request without a file', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/admin/products/1/images')
      .set('Authorization', admin)
      .expect(400);
  });
});
