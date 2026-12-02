import * as fs from 'fs';
import * as path from 'path';
import * as Handlebars from 'handlebars';
import { BadRequestException } from '@nestjs/common';
import { ReportPayloadValidator } from 'src/common/report-contract/report-payload.validator';
import { buildReportRuntimeConfig } from 'src/config/report.config';
import { invoiceFixture } from 'src/common/report-contract/test-fixtures';
import { InvoiceReportTemplateData } from './dto/template-data.interface';

const validator = new ReportPayloadValidator(buildReportRuntimeConfig({}));
const sourceRoot = path.resolve(__dirname, '../..');
const template = Handlebars.compile(fs.readFileSync(path.join(sourceRoot, 'templates/invoice-report/invoice-report.hbs'), 'utf8'));
const schedule = {
  rows: [
    { number: 1, dueDate: '07/01/2026', amount: '100.10', status: 'paid' },
    { number: 2, dueDate: '08/01/2026', amount: '100.20', status: 'pending' },
    { number: 3, dueDate: '09/01/2026', amount: '79.70', status: 'cancelled' },
  ],
  total: '280.00',
};

describe('Invoice installment schedule report', () => {
  it.each(['en', 'fr', 'ar'] as const)('renders all installments with localized labels in %s', locale => {
    const data = validator.validate<InvoiceReportTemplateData>('invoice', invoiceFixture(locale, {
      invoice: { installmentSchedule: schedule },
    })).data;
    const labels = JSON.parse(fs.readFileSync(path.join(sourceRoot, 'i18n', locale, 'reports.json'), 'utf8'));
    const html = template({ ...data, labels: { common: labels.common, report: labels.invoice } });
    for (const row of schedule.rows) {
      expect(html).toContain(row.dueDate);
      expect(html).toContain(row.amount);
      expect(html).toContain(labels.invoice[row.status]);
    }
    expect(html).toContain('280.00');
    expect(html).toContain(labels.invoice.installmentSchedule);
    expect(html).not.toContain(labels.invoice.feeDescription);
    expect(data.invoice.studentName).toBeTruthy();
  });

  it('preserves the existing general invoice when no schedule is supplied', () => {
    const data = validator.validate<InvoiceReportTemplateData>('invoice', invoiceFixture()).data;
    expect(data.invoice.installmentSchedule).toBeUndefined();
    const labels = JSON.parse(fs.readFileSync(path.join(sourceRoot, 'i18n/en/reports.json'), 'utf8'));
    const html = template({ ...data, labels: { common: labels.common, report: labels.invoice } });
    expect(html).toContain(labels.invoice.feeDescription);
    expect(html).not.toContain(labels.invoice.installmentSchedule);
  });

  it('renders an empty schedule without falling back to fee details', () => {
    const data = validator.validate<InvoiceReportTemplateData>('invoice', invoiceFixture('en', {
      invoice: { installmentSchedule: { rows: [], total: '0.00' } },
    })).data;
    const labels = JSON.parse(fs.readFileSync(path.join(sourceRoot, 'i18n/en/reports.json'), 'utf8'));
    const html = template({ ...data, labels: { common: labels.common, report: labels.invoice } });
    expect(html).toContain(labels.invoice.noInstallments);
    expect(html).not.toContain(labels.invoice.feeDescription);
  });

  it('rejects invalid installment status values at the report boundary', () => {
    expect(() => validator.validate('invoice', invoiceFixture('en', {
      invoice: { installmentSchedule: { ...schedule, rows: [{ ...schedule.rows[0], status: 'unknown' }] } },
    }))).toThrow(BadRequestException);
  });
});
