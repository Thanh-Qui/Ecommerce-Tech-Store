import { Global, Module } from '@nestjs/common';
import { UploadsService } from './uploads.service.js';

// @Global: any module can inject UploadsService without importing UploadsModule
@Global()
@Module({
  providers: [UploadsService],
  exports: [UploadsService],
})
export class UploadsModule {}
