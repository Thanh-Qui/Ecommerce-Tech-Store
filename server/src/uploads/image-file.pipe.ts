import {
  BadRequestException,
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
} from '@nestjs/common';

// Same rules as the product image upload (products/admin-images.controller.ts),
// shared by the banner and avatar uploads.
export const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB: the shop's rule, clear error message
// Hard cap for multer: bigger uploads stop being read (413), so they can't fill the memory
export const UPLOAD_HARD_LIMIT = 5 * 1024 * 1024;

// Options for FileInterceptor('file', IMAGE_INTERCEPTOR_OPTIONS)
export const IMAGE_INTERCEPTOR_OPTIONS = {
  limits: { fileSize: UPLOAD_HARD_LIMIT },
};

// Swagger description of a multipart body with one "file" field
export const IMAGE_BODY_SCHEMA = {
  schema: {
    type: 'object' as const,
    properties: { file: { type: 'string' as const, format: 'binary' } },
    required: ['file'],
  },
};

// @UploadedFile(imageFilePipe()): a JPG/PNG/WebP image of at most 2 MB, checked by its content
export function imageFilePipe(): ParseFilePipe {
  return new ParseFilePipe({
    validators: [
      new MaxFileSizeValidator({
        maxSize: MAX_IMAGE_SIZE,
        message: 'Ảnh tối đa 2MB',
      }),
      new FileTypeValidator({
        fileType: /^image\/(jpeg|png|webp)$/,
        errorMessage: 'Chỉ nhận ảnh JPG, PNG hoặc WebP',
      }),
    ],
    exceptionFactory: (error) =>
      new BadRequestException(
        error === 'File is required' ? 'Chưa chọn file ảnh' : error,
      ),
  });
}
