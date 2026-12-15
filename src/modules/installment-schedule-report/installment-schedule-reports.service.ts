import { Injectable } from '@nestjs/common';
import { InstallmentScheduleReportTemplateData } from './dto/template-data.interface';
import { ReportRenderPipeline } from 'src/common/render/report-render.pipeline';
import { ReportPayloadValidator } from 'src/common/report-contract/report-payload.validator';

@Injectable()
export class InstallmentScheduleReportsService {
  constructor(
    private readonly validator: ReportPayloadValidator,
    private readonly pipeline: ReportRenderPipeline,
  ) {}

  /**
   * Validates the assembled payload against the version-1 installment schedule contract and
   * renders it. A4 portrait like the legacy report, with no generated text footer (legacy prints
   * none): the bottom of the page is the signature or the footer banner.
   */
  async createPdfFromData(rawPayload: unknown, correlationId?: string): Promise<Buffer> {
    const validated = this.validator.validate<InstallmentScheduleReportTemplateData>('installmentSchedule', rawPayload);

    return this.pipeline.render({
      reportType: 'installmentSchedule',
      templatePath: 'installment-schedule-report/installment-schedule-report.hbs',
      validated,
      correlationId,
      layout: (context) => ({
        format: 'A4',
        margin: { top: '25px', right: '25px', left: '25px' },
        footerTitle: context.labels.report.footerTitle ?? 'Installments Schedule',
        textFooter: false,
        marginBottom: '25px',
      }),
    });
  }
}
