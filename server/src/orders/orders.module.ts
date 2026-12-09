import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderItem } from './entities/order-item.entity.js';
import { Order } from './entities/order.entity.js';
import { AdminOrdersController } from './admin-orders.controller.js';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';

@Module({
  // Registers the entities (autoLoadEntities). The service works through
  // DataSource/EntityManager inside transactions, so no repository is injected.
  imports: [TypeOrmModule.forFeature([Order, OrderItem])],
  controllers: [OrdersController, AdminOrdersController],
  providers: [OrdersService],
  exports: [OrdersService], // the chatbot looks up a customer's own orders
})
export class OrdersModule {}
