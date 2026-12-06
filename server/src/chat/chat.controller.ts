import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { Public } from '../auth/decorators/public.decorator.js';
import { requestLang } from '../common/i18n/translate.js';
import { ChatService, type ChatReply } from './chat.service.js';
import { ChatMessageDto } from './dto/chat-message.dto.js';

@ApiTags('chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  // Anyone can chat, logged in or not
  @Public()
  @Post()
  @HttpCode(200) // nothing is created: 200, not POST's default 201
  send(
    @Body() dto: ChatMessageDto,
    @Req() request: Request,
  ): Promise<ChatReply> {
    return this.chatService.answer(
      dto.message,
      dto.lang ?? requestLang(request),
    );
  }
}
