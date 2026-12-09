import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

// One earlier message of the conversation, as the widget remembers it
export class ChatTurnDto {
  @IsIn(['user', 'assistant'], {
    message: 'role chỉ nhận: user, assistant',
  })
  role: 'user' | 'assistant';

  @IsString({ message: 'text phải là chuỗi' })
  @MaxLength(2000, { message: 'text tối đa 2000 ký tự' })
  text: string;

  // Slugs of the product cards shown with a bot message
  @IsOptional()
  @IsArray({ message: 'products phải là mảng' })
  @ArrayMaxSize(4, { message: 'products tối đa 4 sản phẩm' })
  @IsString({ each: true, message: 'products phải là mảng chuỗi' })
  @MaxLength(220, { each: true, message: 'products: slug quá dài' })
  products?: string[];
}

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

  // The last messages before this one (oldest first), so the bot understands
  // follow-ups like "cái nào rẻ hơn?". Kept short: every message costs AI tokens.
  @IsOptional()
  @IsArray({ message: 'history phải là mảng' })
  @ArrayMaxSize(12, { message: 'history tối đa 12 tin nhắn' })
  @ValidateNested({ each: true })
  @Type(() => ChatTurnDto)
  history?: ChatTurnDto[];
}
