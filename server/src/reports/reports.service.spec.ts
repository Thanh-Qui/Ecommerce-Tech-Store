import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { ReportsService } from './reports.service.js';

describe('ReportsService', () => {
  let service: ReportsService;
  const dataSource = { query: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();
    service = module.get(ReportsService);
  });

  describe('revenueByDay', () => {
    it('turns Vietnam days into UTC boundaries for the SQL parameters', async () => {
      dataSource.query.mockResolvedValue([]);

      await service.revenueByDay({ from: '2026-11-01', to: '2026-11-03' });

      // 00:00 on Nov 1 in Vietnam (UTC+7) is 17:00 on Oct 31 in UTC.
      // The end is exclusive: 00:00 on Nov 4 in Vietnam.
      const [, params] = dataSource.query.mock.calls[0] ?? [];
      expect(params).toEqual([
        new Date('2026-10-31T17:00:00.000Z'),
        new Date('2026-11-03T17:00:00.000Z'),
      ]);
    });

    it('returns every day of the range, 0 for days without orders', async () => {
      dataSource.query.mockResolvedValue([
        { date: '2026-11-02', orders: 2, revenue: 50000000 },
      ]);

      const days = await service.revenueByDay({
        from: '2026-11-01',
        to: '2026-11-03',
      });

      expect(days).toEqual([
        { date: '2026-11-01', orders: 0, revenue: 0 },
        { date: '2026-11-02', orders: 2, revenue: 50000000 },
        { date: '2026-11-03', orders: 0, revenue: 0 },
      ]);
    });

    it('defaults to the last 30 days', async () => {
      dataSource.query.mockResolvedValue([]);
      await expect(service.revenueByDay({})).resolves.toHaveLength(30);
    });

    it.each([
      ['a day that does not exist', { from: '2026-02-31' }],
      ['from after to', { from: '2026-11-10', to: '2026-11-01' }],
      ['more than a year', { from: '2024-01-01', to: '2026-01-01' }],
    ])('rejects %s with 400', async (_case, range) => {
      await expect(service.revenueByDay(range)).rejects.toThrow(
        BadRequestException,
      );
      expect(dataSource.query).not.toHaveBeenCalled();
    });
  });

  describe('summary', () => {
    it('counts revenue from completed orders only', async () => {
      dataSource.query
        .mockResolvedValueOnce([
          { status: 'completed', orders: 4, total: 100000000 },
          { status: 'cancelled', orders: 1, total: 30000000 },
          { status: 'pending', orders: 2, total: 20000000 },
        ])
        .mockResolvedValueOnce([{ itemsSold: 6 }]);

      const summary = await service.summary({
        from: '2026-11-01',
        to: '2026-11-30',
      });

      expect(summary).toMatchObject({
        revenue: 100000000,
        completedOrders: 4,
        averageOrderValue: 25000000,
        itemsSold: 6,
        ordersByStatus: { completed: 4, cancelled: 1, pending: 2 },
      });
    });
  });
});
