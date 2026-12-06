import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import {
  IMAGE_BODY_SCHEMA,
  IMAGE_INTERCEPTOR_OPTIONS,
  imageFilePipe,
} from '../uploads/image-file.pipe.js';
import { BannersService } from './banners.service.js';
// Regular imports: ValidationPipe needs the DTO classes at runtime
import { CreateBannerDto } from './dto/create-banner.dto.js';
import { UpdateBannerDto } from './dto/update-banner.dto.js';

// GET /api/v1/banners: what the home page shows
@ApiTags('Banner')
@Controller('banners')
export class BannersController {
  constructor(private readonly banners: BannersService) {}

  @Public()
  @ApiOperation({
    summary:
      'Banner đang chạy trên trang chủ (đang bật và trong thời gian hiển thị)',
  })
  @Get()
  findActive() {
    return this.banners.findActive();
  }
}

// /api/v1/admin/banners: managed by admins only
@ApiTags('Admin: Banner')
@Roles('admin')
@Controller('admin/banners')
export class AdminBannersController {
  constructor(private readonly banners: BannersService) {}

  @ApiOperation({ summary: 'Tất cả banner, kể cả đang ẩn hoặc hết hạn' })
  @Get()
  findAll() {
    return this.banners.findAll();
  }

  @ApiOperation({ summary: 'Chi tiết một banner' })
  @ApiNotFoundResponse({ description: 'Không có banner' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.banners.findOne(id);
  }

  @ApiOperation({ summary: 'Tạo banner (upload ảnh trước để lấy imageUrl)' })
  @ApiBadRequestResponse({ description: 'Dữ liệu không hợp lệ' })
  @Post()
  create(@Body() dto: CreateBannerDto) {
    return this.banners.create(dto);
  }

  @ApiOperation({ summary: 'Sửa banner (gửi trường nào sửa trường đó)' })
  @ApiNotFoundResponse({ description: 'Không có banner' })
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBannerDto) {
    return this.banners.update(id, dto);
  }

  @ApiOperation({ summary: 'Xoá banner (xoá cả file ảnh đã upload)' })
  @ApiNotFoundResponse({ description: 'Không có banner' })
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.banners.remove(id);
  }

  @ApiOperation({
    summary: 'Upload ảnh banner (JPG, PNG, WebP, tối đa 2MB), trả về url',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody(IMAGE_BODY_SCHEMA)
  @ApiBadRequestResponse({
    description: 'Không có file, sai loại hoặc quá lớn',
  })
  @UseInterceptors(FileInterceptor('file', IMAGE_INTERCEPTOR_OPTIONS))
  @Post('image')
  uploadImage(@UploadedFile(imageFilePipe()) file: Express.Multer.File) {
    return this.banners.uploadImage(file);
  }
}
