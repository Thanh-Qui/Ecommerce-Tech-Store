import { Controller, Get, Query } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import {
  ReportRangeQueryDto,
  TopProductsQueryDto,
} from './dto/report-range-query.dto.js';
import { ReportsService } from './reports.service.js';

@ApiTags('Admin: Báo cáo')
@ApiBadRequestResponse({ description: 'Khoảng ngày không hợp lệ' })
@Roles('admin')
@Controller('admin/reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @ApiOperation({
    summary: 'Doanh thu, số đơn theo trạng thái, giá trị đơn trung bình',
  })
  @Get('summary')
  summary(@Query() query: ReportRangeQueryDto) {
    return this.reports.summary(query);
  }

  @ApiOperation({ summary: 'Doanh thu từng ngày (đơn đã hoàn thành)' })
  @Get('revenue-by-day')
  revenueByDay(@Query() query: ReportRangeQueryDto) {
    return this.reports.revenueByDay(query);
  }

  @ApiOperation({ summary: 'Sản phẩm bán chạy nhất theo số lượng' })
  @Get('top-products')
  topProducts(@Query() query: TopProductsQueryDto) {
    return this.reports.topProducts(query);
  }
}
