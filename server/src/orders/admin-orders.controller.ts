import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import {
  ListAdminOrdersQueryDto,
  UpdateOrderStatusDto,
} from './dto/admin-orders.dto.js';
import { OrdersService } from './orders.service.js';

@ApiTags('Admin: Đơn hàng')
@Roles('admin')
@Controller('admin/orders')
export class AdminOrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @ApiOperation({
    summary: 'Tất cả đơn hàng, lọc theo trạng thái, tìm theo mã/SĐT/tên',
  })
  @Get()
  findAll(@Query() query: ListAdminOrdersQueryDto) {
    return this.ordersService.findAllForAdmin(query);
  }

  @ApiOperation({ summary: 'Chi tiết đơn hàng, kèm thông tin người đặt' })
  @ApiNotFoundResponse({ description: 'Không có đơn' })
  @Get(':code')
  findOne(@Param('code') code: string) {
    return this.ordersService.findByCodeForAdmin(code);
  }

  @ApiOperation({
    summary:
      'Đổi trạng thái: pending → confirmed → shipping → completed; huỷ khi pending/confirmed (trả kho)',
  })
  @ApiNotFoundResponse({ description: 'Không có đơn' })
  @ApiConflictResponse({ description: 'Bước chuyển trạng thái không hợp lệ' })
  @Patch(':code/status')
  changeStatus(@Param('code') code: string, @Body() dto: UpdateOrderStatusDto) {
    return this.ordersService.changeStatus(code, dto.status);
  }
}
