import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
// Regular import: ValidationPipe needs the DTO class at runtime
import { UpdateSettingsDto } from './dto/update-settings.dto.js';
import { SettingsService } from './settings.service.js';

// GET /api/v1/settings: links the web app shows (Messenger, Zalo, Facebook)
@ApiTags('Setting')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Public()
  @ApiOperation({
    summary: 'Cài đặt công khai của shop (link Messenger, Zalo, Facebook)',
  })
  @Get()
  getAll() {
    return this.settings.getAll();
  }
}

// /api/v1/admin/settings: changed by admins only
@ApiTags('Admin: Setting')
@Roles('admin')
@Controller('admin/settings')
export class AdminSettingsController {
  constructor(private readonly settings: SettingsService) {}

  @ApiOperation({
    summary:
      'Sửa cài đặt (gửi trường nào sửa trường đó, chuỗi rỗng = xoá link)',
  })
  @ApiBadRequestResponse({ description: 'Link không hợp lệ' })
  @Patch()
  update(@Body() dto: UpdateSettingsDto) {
    return this.settings.update(dto);
  }
}
