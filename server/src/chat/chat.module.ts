import { Module } from '@nestjs/common';
import { ProductsModule } from '../products/products.module.js';
import { ChatController } from './chat.controller.js';
import { ChatService } from './chat.service.js';

@Module({
  imports: [ProductsModule], // for ProductsService
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule {}
