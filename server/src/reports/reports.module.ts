import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller.js';
import { ReportsService } from './reports.service.js';

// Read-only module: plain SQL through DataSource, no entity of its own
@Module({
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
