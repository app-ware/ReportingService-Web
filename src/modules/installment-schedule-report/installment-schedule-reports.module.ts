import { Module } from '@nestjs/common';
import { InstallmentScheduleReportsController } from './installment-schedule-reports.controller';
import { InstallmentScheduleReportsService } from './installment-schedule-reports.service';

/** Rendering infrastructure comes from the global `RenderModule`, see IncidentReportsModule. */
@Module({
  controllers: [InstallmentScheduleReportsController],
  providers: [InstallmentScheduleReportsService],
})
export class InstallmentScheduleReportsModule {}
