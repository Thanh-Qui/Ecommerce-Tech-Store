import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { bearer } from './auth-helper.js';

// Runs the real SQL of the reports. Works with or without the sample orders
// (npm run db:seed-orders): it checks that the reports agree with each other.
// The last 90 days up to today, so the test keeps working next year
const DAY_MS = 24 * 60 * 60 * 1000;
const day = (msAgo: number) =>
  new Date(Date.now() - msAgo).toISOString().slice(0, 10);
const RANGE = `from=${day(89 * DAY_MS)}&to=${day(0)}`;

describe('Reports (e2e)', () => {
  let app: INestApplication<App>;
  let admin: string;

  const get = (path: string) =>
    request(app.getHttpServer())
      .get(`/api/v1/admin/reports/${path}`)
      .set('Authorization', admin);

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

  it('the daily revenue adds up to the summary revenue', async () => {
    const summary = (await get(`summary?${RANGE}`).expect(200)).body;
    const days = (await get(`revenue-by-day?${RANGE}`).expect(200)).body;

    expect(days).toHaveLength(90);
    const total = days.reduce(
      (sum: number, day: { revenue: number }) => sum + day.revenue,
      0,
    );
    expect(total).toBe(summary.revenue);
  });

  it('top products are sorted by quantity, best first', async () => {
    const top = (await get(`top-products?${RANGE}&limit=5`)).body;

    expect(top.length).toBeLessThanOrEqual(5);
    const quantities = top.map((p: { quantity: number }) => p.quantity);
    expect(quantities).toEqual([...quantities].sort((a, b) => b - a));
  });

  it('rejects an impossible date', async () => {
    await get('summary?from=2026-02-31').expect(400);
  });

  it('is admin only', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/admin/reports/summary')
      .set('Authorization', await bearer(app, 'customer'))
      .expect(403);
  });
});
