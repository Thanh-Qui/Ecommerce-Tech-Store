import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

// Body of POST /api/v1/chat
export class ChatMessageDto {
  @IsString({ message: 'Tin nhắn phải là chuỗi' })
  @IsNotEmpty({ message: 'Tin nhắn không được để trống' })
  @MaxLength(500, { message: 'Tin nhắn tối đa 500 ký tự' })
  message: string;

  // Language of the answer. Without it, the Accept-Language header decides.
  @IsOptional()
  @IsIn(['vi', 'en'], { message: 'lang chỉ nhận: vi, en' })
  lang?: 'vi' | 'en';
}
