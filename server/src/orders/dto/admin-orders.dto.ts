import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { ORDER_STATUSES, type OrderStatus } from '../entities/order.entity.js';

// GET /api/v1/admin/orders?status=&q=&page=&limit=
export class ListAdminOrdersQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: ORDER_STATUSES })
  @IsOptional()
  @IsIn(ORDER_STATUSES, { message: `status: ${ORDER_STATUSES.join(', ')}` })
  status?: OrderStatus;

  @ApiPropertyOptional({
    description: 'Mã đơn, số điện thoại hoặc tên người nhận',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;
}

// Body of PATCH /api/v1/admin/orders/:code/status
export class UpdateOrderStatusDto {
  @ApiProperty({ enum: ORDER_STATUSES, example: 'confirmed' })
  @IsIn(ORDER_STATUSES, { message: `status: ${ORDER_STATUSES.join(', ')}` })
  status: OrderStatus;
}
