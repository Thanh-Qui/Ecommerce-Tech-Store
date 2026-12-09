import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { OrdersModule } from '../orders/orders.module.js';
import { ProductsModule } from '../products/products.module.js';
import { SettingsModule } from '../settings/settings.module.js';
import {
  CHAT_AI_CONFIG,
  ChatAiService,
  createChatAiConfig,
} from './chat-ai.service.js';
import { ChatCatalog } from './chat-catalog.js';
import { ChatRulesService } from './chat-rules.service.js';
import { ChatController } from './chat.controller.js';
import { ChatService } from './chat.service.js';

// Behind nginx (Docker), every request comes from nginx's address: the real visitor
// is in X-Real-IP, which nginx overwrites, so a visitor cannot fake it.
// The header is only trusted when the request comes from a private network (nginx).
const PRIVATE_IP =
  /^(::ffff:)?(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|^::1$/;

function visitorIp(request: Record<string, unknown>): string {
  const ip = typeof request.ip === 'string' ? request.ip : '';
  const headers = request.headers as Record<string, string | undefined>;
  const realIp = headers['x-real-ip'];
  return realIp && PRIVATE_IP.test(ip) ? realIp : ip;
}

@Module({
  imports: [
    ProductsModule, // ProductsService
    OrdersModule, // OrdersService: a customer's own orders
    SettingsModule, // Messenger / Zalo links
    // At most CHAT_RATE_LIMIT messages per minute per visitor (default 20)
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [
          { ttl: 60_000, limit: Number(config.get('CHAT_RATE_LIMIT', 20)) },
        ],
        getTracker: visitorIp,
        errorMessage: 'Bạn nhắn hơi nhanh, đợi một chút rồi thử lại nhé',
      }),
    }),
  ],
  controllers: [ChatController],
  providers: [
    // The Claude client, or null when there is no ANTHROPIC_API_KEY
    {
      provide: CHAT_AI_CONFIG,
      inject: [ConfigService],
      useFactory: createChatAiConfig,
    },
    ChatCatalog,
    ChatAiService,
    ChatRulesService,
    ChatService,
  ],
})
export class ChatModule {}
