import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import {
  SettingsService,
  type ShopSettings,
} from './../src/settings/settings.service.js';
import { bearer } from './auth-helper.js';

describe('Shop settings (e2e)', () => {
  let app: INestApplication<App>;
  let admin: string;
  // The links the local database had before the tests: put back afterwards
  let before: ShopSettings;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
    admin = await bearer(app, 'admin');
    before = await app.get(SettingsService).getAll();
  });

  afterAll(async () => {
    await app.get(SettingsService).update(before);
    await app.close();
  });

  it('only admins change settings', async () => {
    await request(app.getHttpServer())
      .patch('/api/v1/admin/settings')
      .send({ zaloUrl: 'https://zalo.me/1' })
      .expect(401);
    await request(app.getHttpServer())
      .patch('/api/v1/admin/settings')
      .set('Authorization', await bearer(app, 'customer'))
      .send({ zaloUrl: 'https://zalo.me/1' })
      .expect(403);
  });

  it('saves the links an admin sends and shows them to everyone', async () => {
    await request(app.getHttpServer())
      .patch('/api/v1/admin/settings')
      .set('Authorization', admin)
      .send({ messengerUrl: 'https://m.me/e2e-shop', zaloUrl: '' })
      .expect(200);

    const res = await request(app.getHttpServer())
      .get('/api/v1/settings')
      .expect(200);
    expect(res.body).toEqual({
      facebookUrl: before.facebookUrl,
      messengerUrl: 'https://m.me/e2e-shop',
      zaloUrl: '',
    });
  });

  it('the chatbot offers the Messenger link', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/chat')
      .send({ message: 'cho mình nhắn tin với nhân viên' })
      .expect(200);
    expect(res.body.links).toContainEqual({
      label: 'Chat qua Messenger',
      url: 'https://m.me/e2e-shop',
    });
  });

  it('accepts only http(s) links', async () => {
    const res = await request(app.getHttpServer())
      .patch('/api/v1/admin/settings')
      .set('Authorization', admin)
      .set('Accept-Language', 'en')
      .send({ facebookUrl: 'javascript:alert(1)' })
      .expect(400);
    expect(res.body.message).toContain(
      'The Facebook link must start with https://',
    );
  });
});
