import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { ORDER_STATUSES, type OrderStatus } from './entities/order.entity.js';
import { NEXT_STATUSES, OrdersService } from './orders.service.js';

describe('OrdersService.changeStatus (admin)', () => {
  let service: OrdersService;

  let lockedOrder: { id: string; status: OrderStatus; items: object[] } | null;
  const queryBuilder = {
    setLock: vi.fn().mockReturnThis(),
    leftJoinAndSelect: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    getOne: vi.fn(async () => lockedOrder),
  };
  const manager = {
    getRepository: vi.fn(() => ({ createQueryBuilder: () => queryBuilder })),
    increment: vi.fn(),
    update: vi.fn(),
  };
  const dataSource = {
    transaction: vi.fn((callback: (m: typeof manager) => unknown) =>
      callback(manager),
    ),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [OrdersService, { provide: DataSource, useValue: dataSource }],
    }).compile();
    service = module.get(OrdersService);
  });

  // Every (from, to) pair: 5 x 5 = 25 cases, generated from the status list
  const pairs = ORDER_STATUSES.flatMap((from) =>
    ORDER_STATUSES.map((to) => [from, to] as const),
  );

  it.each(pairs)('%s -> %s follows NEXT_STATUSES', async (from, to) => {
    lockedOrder = {
      id: 'o1',
      status: from,
      items: [{ variantId: 4, quantity: 2 }],
    };
    const allowed = NEXT_STATUSES[from].includes(to);

    if (allowed) {
      await expect(service.changeStatus('TS1', to)).resolves.toMatchObject({
        status: to,
      });
      // Only a cancellation gives the stock back
      expect(manager.increment).toHaveBeenCalledTimes(
        to === 'cancelled' ? 1 : 0,
      );
    } else {
      await expect(service.changeStatus('TS1', to)).rejects.toThrow(
        ConflictException,
      );
      expect(manager.update).not.toHaveBeenCalled();
    }
  });

  it('returns 404 for an unknown order', async () => {
    lockedOrder = null;
    await expect(service.changeStatus('TS0', 'confirmed')).rejects.toThrow(
      NotFoundException,
    );
  });
});
