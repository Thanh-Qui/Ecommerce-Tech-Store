import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { OrderStatus } from '../orders/entities/order.entity.js';
import type {
  ReportRangeQueryDto,
  TopProductsQueryDto,
} from './dto/report-range-query.dto.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;

// A range of Vietnam days turned into UTC instants, because Orders.createdAt is UTC.
// Vietnam day 2026-11-01 = from 2026-10-31T17:00Z (included) to 2026-11-01T17:00Z (excluded)
interface DayRange {
  from: string; // "2026-10-01"
  to: string; // "2026-10-31"
  startUtc: Date;
  endUtc: Date; // exclusive
}

export interface DailyRevenue {
  date: string;
  orders: number;
  revenue: number;
}

export interface TopProduct {
  productId: number;
  name: string;
  slug: string;
  thumbnailUrl: string | null;
  quantity: number;
  revenue: number;
}

@Injectable()
export class ReportsService {
  // Reports read across many tables with GROUP BY: plain SQL is the clearest tool
  constructor(private readonly dataSource: DataSource) {}

  // Key figures for the dashboard cards
  async summary(query: ReportRangeQueryDto) {
    const range = this.toRange(query);

    // One row per status present in the range. @0, @1 are parameters, never glued text
    const byStatus: { status: OrderStatus; orders: number; total: number }[] =
      await this.dataSource.query(
        `SELECT status, COUNT(*) AS orders, SUM(total) AS total
         FROM Orders
         WHERE createdAt >= @0 AND createdAt < @1
         GROUP BY status`,
        [range.startUtc, range.endUtc],
      );

    const [{ itemsSold }]: { itemsSold: number }[] =
      await this.dataSource.query(
        `SELECT COALESCE(SUM(i.quantity), 0) AS itemsSold
       FROM OrderItems i
       JOIN Orders o ON o.id = i.orderId
       WHERE o.status = 'completed' AND o.createdAt >= @0 AND o.createdAt < @1`,
        [range.startUtc, range.endUtc],
      );

    // Revenue = money from completed orders only (cancelled never paid, others not yet)
    const completed = byStatus.find((row) => row.status === 'completed');
    const revenue = completed?.total ?? 0;
    const completedOrders = completed?.orders ?? 0;
    return {
      from: range.from,
      to: range.to,
      revenue,
      completedOrders,
      averageOrderValue: completedOrders
        ? Math.round(revenue / completedOrders)
        : 0,
      itemsSold,
      ordersByStatus: Object.fromEntries(
        byStatus.map((row) => [row.status, row.orders]),
      ),
    };
  }

  // Revenue per day, EVERY day of the range: a chart needs the days without orders too
  async revenueByDay(query: ReportRangeQueryDto): Promise<DailyRevenue[]> {
    const range = this.toRange(query);

    // CROSS APPLY computes the Vietnam date once per row, then we group by it.
    // CONVERT(CHAR(10), date, 23) formats a DATE as 'yyyy-mm-dd'.
    const rows: DailyRevenue[] = await this.dataSource.query(
      `SELECT CONVERT(CHAR(10), d.day, 23) AS date,
              COUNT(*) AS orders,
              SUM(o.total) AS revenue
       FROM Orders o
       CROSS APPLY (SELECT CAST(DATEADD(HOUR, 7, o.createdAt) AS DATE) AS day) d
       WHERE o.status = 'completed' AND o.createdAt >= @0 AND o.createdAt < @1
       GROUP BY d.day
       ORDER BY d.day`,
      [range.startUtc, range.endUtc],
    );

    // Fill the gaps with 0 in JavaScript (simpler than a calendar table in SQL)
    const byDate = new Map(rows.map((row) => [row.date, row]));
    const days: DailyRevenue[] = [];
    for (
      let t = Date.parse(range.from);
      t <= Date.parse(range.to);
      t += DAY_MS
    ) {
      const date = new Date(t).toISOString().slice(0, 10);
      days.push(byDate.get(date) ?? { date, orders: 0, revenue: 0 });
    }
    return days;
  }

  // Best sellers by units sold, grouped by product (all its variants together)
  topProducts(query: TopProductsQueryDto): Promise<TopProduct[]> {
    const range = this.toRange(query);
    return this.dataSource.query(
      `SELECT TOP (@2)
              p.id AS productId, p.name, p.slug, p.thumbnailUrl,
              SUM(i.quantity) AS quantity,
              SUM(i.unitPrice * i.quantity) AS revenue
       FROM OrderItems i
       JOIN Orders o ON o.id = i.orderId
       JOIN ProductVariants v ON v.id = i.variantId
       JOIN Products p ON p.id = v.productId
       WHERE o.status = 'completed' AND o.createdAt >= @0 AND o.createdAt < @1
       GROUP BY p.id, p.name, p.slug, p.thumbnailUrl
       ORDER BY quantity DESC, revenue DESC`,
      [range.startUtc, range.endUtc, query.limit],
    );
  }

  private toRange({ from, to }: ReportRangeQueryDto): DayRange {
    // "Today" in Vietnam, as yyyy-mm-dd
    const today = new Date(Date.now() + VIETNAM_OFFSET_MS)
      .toISOString()
      .slice(0, 10);
    const end = to ?? today;
    const endMs = this.parseDay(end);
    const start =
      from ?? new Date(endMs - 29 * DAY_MS).toISOString().slice(0, 10);
    const startMs = this.parseDay(start);

    if (startMs > endMs) {
      throw new BadRequestException('from phải trước hoặc bằng to');
    }
    if (endMs - startMs > 366 * DAY_MS) {
      throw new BadRequestException('Khoảng thời gian tối đa 1 năm');
    }
    return {
      from: start,
      to: end,
      startUtc: new Date(startMs - VIETNAM_OFFSET_MS),
      endUtc: new Date(endMs + DAY_MS - VIETNAM_OFFSET_MS),
    };
  }

  // "2026-02-31" passes the YYYY-MM-DD pattern, and Date.parse quietly turns it into
  // March 3. Formatting the result back must give the same text, otherwise it's no real day.
  private parseDay(day: string): number {
    const ms = Date.parse(day);
    if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== day) {
      throw new BadRequestException(`Ngày không hợp lệ: ${day}`);
    }
    return ms;
  }
}
