import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { User } from './../src/users/user.entity.js';

// The smallest valid PNG (1x1 pixel)
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC',
  'base64',
);

// Avatar upload needs a real account: the profile is read from the database
describe('Avatar (e2e)', () => {
  let app: INestApplication<App>;
  let token: string;
  const email = `avatar-e2e-${Date.now()}@test.local`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email, password: 'matkhau123', fullName: 'Avatar Test' })
      .expect(201);
    token = `Bearer ${res.body.accessToken}`;
  });

  afterAll(async () => {
    await app.get(DataSource).getRepository(User).delete({ email });
    await app.close();
  });

  const onDisk = (url: string) =>
    resolve('uploads', url.slice('/uploads/'.length));

  it('needs a login', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/me/avatar')
      .attach('file', PNG, 'me.png')
      .expect(401);
  });

  it('uploads, replaces and removes the avatar, never leaking passwordHash', async () => {
    const first = await request(app.getHttpServer())
      .post('/api/v1/auth/me/avatar')
      .set('Authorization', token)
      .attach('file', PNG, 'me.png')
      .expect(200);
    expect(first.body.avatarUrl).toMatch(
      /^\/uploads\/avatars\/[0-9a-f-]{36}\.png$/,
    );
    expect(first.body).not.toHaveProperty('passwordHash');
    expect(existsSync(onDisk(first.body.avatarUrl))).toBe(true);

    // GET /auth/me sees the new avatar
    const me = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', token)
      .expect(200);
    expect(me.body.avatarUrl).toBe(first.body.avatarUrl);

    // A new upload deletes the previous file
    const second = await request(app.getHttpServer())
      .post('/api/v1/auth/me/avatar')
      .set('Authorization', token)
      .attach('file', PNG, 'me2.png')
      .expect(200);
    expect(existsSync(onDisk(first.body.avatarUrl))).toBe(false);

    const removed = await request(app.getHttpServer())
      .delete('/api/v1/auth/me/avatar')
      .set('Authorization', token)
      .expect(200);
    expect(removed.body.avatarUrl).toBeNull();
    expect(removed.body).not.toHaveProperty('passwordHash');
    expect(existsSync(onDisk(second.body.avatarUrl))).toBe(false);
  });

  it('rejects files that are not images', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/me/avatar')
      .set('Authorization', token)
      .attach('file', Buffer.from('hello'), {
        filename: 'me.png',
        contentType: 'image/png',
      })
      .expect(400);
    expect(res.body.message).toBe('Chỉ nhận ảnh JPG, PNG hoặc WebP');
  });
});
