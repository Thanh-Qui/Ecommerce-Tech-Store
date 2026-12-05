import {
  BadRequestException,
  Controller,
  Delete,
  FileTypeValidator,
  HttpCode,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  ParseIntPipe,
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
import { Roles } from '../auth/decorators/roles.decorator.js';
import { AdminImagesService } from './admin-images.service.js';

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB: the shop's rule, clear error message
// Hard cap for multer: it stops reading bigger uploads (413 Payload Too Large),
// so a 1 GB file can't fill the server memory before our validators even run
const UPLOAD_HARD_LIMIT = 5 * 1024 * 1024;

@ApiTags('Admin: Sản phẩm')
@Roles('admin')
@Controller('admin')
export class AdminImagesController {
  constructor(private readonly adminImages: AdminImagesService) {}

  // multipart/form-data with one field "file" (like <input type="file" name="file">)
  @ApiOperation({ summary: 'Upload ảnh sản phẩm (JPG, PNG, WebP, tối đa 2MB)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
      required: ['file'],
    },
  })
  @ApiBadRequestResponse({
    description: 'Không có file, sai loại hoặc quá lớn',
  })
  @ApiNotFoundResponse({ description: 'Không có sản phẩm' })
  // FileInterceptor runs multer: it reads the "file" field into memory (file.buffer)
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: UPLOAD_HARD_LIMIT } }),
  )
  @Post('products/:id/images')
  upload(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: MAX_IMAGE_SIZE,
            message: 'Ảnh tối đa 2MB',
          }),
          // Checks the real content (the first bytes of the file), not the name:
          // "virus.exe" renamed to "photo.jpg" is still rejected
          new FileTypeValidator({
            fileType: /^image\/(jpeg|png|webp)$/,
            errorMessage: 'Chỉ nhận ảnh JPG, PNG hoặc WebP',
          }),
        ],
        // The one message a validator can't set: no file was sent at all
        exceptionFactory: (error) =>
          new BadRequestException(
            error === 'File is required' ? 'Chưa chọn file ảnh' : error,
          ),
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.adminImages.add(id, file);
  }

  @ApiOperation({ summary: 'Xoá ảnh sản phẩm (xoá cả file đã upload)' })
  @ApiNotFoundResponse({ description: 'Không có ảnh' })
  @Delete('images/:id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.adminImages.remove(id);
  }
}
