import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

// An image we serve ourselves (/uploads/..., /images/...) or a full https URL
const IMAGE_URL = /^(https?:\/\/\S+|\/(uploads|images)\/\S+)$/;
// A page of this site (/san-pham?...) or an external https link
const LINK_URL = /^(\/\S*|https?:\/\/\S+)$/;

// Body of POST /api/v1/admin/banners. Upload the image first
// (POST /admin/banners/image), then send the URL it returned as imageUrl.
export class CreateBannerDto {
  @ApiProperty({ example: 'Siêu sale cuối năm' })
  @IsString({ message: 'Tiêu đề phải là chuỗi' })
  @IsNotEmpty({ message: 'Tiêu đề không được để trống' })
  @MaxLength(150, { message: 'Tiêu đề tối đa 150 ký tự' })
  title: string;

  @ApiPropertyOptional({ example: 'Year-end mega sale' })
  @IsOptional()
  @IsString({ message: 'Tiêu đề tiếng Anh phải là chuỗi' })
  @MaxLength(150, { message: 'Tiêu đề tiếng Anh tối đa 150 ký tự' })
  titleEn?: string | null;

  @ApiPropertyOptional({ example: 'Giảm đến 30% cho iPhone và AirPods' })
  @IsOptional()
  @IsString({ message: 'Mô tả phải là chuỗi' })
  @MaxLength(300, { message: 'Mô tả tối đa 300 ký tự' })
  subtitle?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString({ message: 'Mô tả tiếng Anh phải là chuỗi' })
  @MaxLength(300, { message: 'Mô tả tiếng Anh tối đa 300 ký tự' })
  subtitleEn?: string | null;

  @ApiPropertyOptional({ example: 'Mua ngay' })
  @IsOptional()
  @IsString({ message: 'Chữ trên nút phải là chuỗi' })
  @MaxLength(50, { message: 'Chữ trên nút tối đa 50 ký tự' })
  buttonText?: string | null;

  @ApiPropertyOptional({ example: 'Shop now' })
  @IsOptional()
  @IsString({ message: 'Chữ trên nút (tiếng Anh) phải là chuỗi' })
  @MaxLength(50, { message: 'Chữ trên nút (tiếng Anh) tối đa 50 ký tự' })
  buttonTextEn?: string | null;

  @ApiProperty({ example: '/images/banners/year-end-sale.svg' })
  @Matches(IMAGE_URL, { message: 'Ảnh banner không hợp lệ' })
  @MaxLength(500, { message: 'Đường dẫn ảnh tối đa 500 ký tự' })
  imageUrl: string;

  @ApiPropertyOptional({ example: '/san-pham?category=dien-thoai' })
  @IsOptional()
  @Matches(LINK_URL, {
    message: 'Liên kết phải bắt đầu bằng / hoặc http(s)://',
  })
  @MaxLength(500, { message: 'Liên kết tối đa 500 ký tự' })
  linkUrl?: string | null;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean({ message: 'showText phải là true hoặc false' })
  showText?: boolean;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt({ message: 'Thứ tự phải là số nguyên' })
  @Min(0, { message: 'Thứ tự không được âm' })
  sortOrder?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean({ message: 'isActive phải là true hoặc false' })
  isActive?: boolean;

  // ISO date strings like "2026-12-20T00:00:00Z", turned into Date objects by @Type
  @ApiPropertyOptional({ example: '2026-12-20T00:00:00.000Z' })
  @IsOptional()
  @Type(() => Date)
  @IsDate({ message: 'Ngày bắt đầu không hợp lệ' })
  startsAt?: Date | null;

  @ApiPropertyOptional({ example: '2027-01-05T00:00:00.000Z' })
  @IsOptional()
  @Type(() => Date)
  @IsDate({ message: 'Ngày kết thúc không hợp lệ' })
  endsAt?: Date | null;
}
