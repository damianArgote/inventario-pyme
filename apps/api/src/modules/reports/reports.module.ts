import { Module } from '@nestjs/common';
import { ReportsController } from './reports.controller.js';
import { ReportsService } from './reports.service.js';
import { ReportsRepository } from './repositories/reports.repository.js';
import { ExportService } from './export.service.js';
import { ConfigModule } from '../config/config.module.js';

@Module({
  imports: [ConfigModule],
  controllers: [ReportsController],
  providers: [ReportsService, ReportsRepository, ExportService],
})
export class ReportsModule {}
