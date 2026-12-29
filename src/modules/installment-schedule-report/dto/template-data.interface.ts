/**
 * Payload for the full installments schedule of one tuition invoice (legacy
 * `InstallmentsReport.rpt` / `InstallmentsReportCustomized.rpt`). Nursery formats every value and
 * computes every total; `status` is a value the template turns into a row mark. See `../.md`.
 */
export interface InstallmentScheduleReportTemplateData {
  /** Printed when the Invoice banner is not used (legacy: "Use Image" off). */
  center: {
    name: string;
    address: string | null;
    landLine: string | null;
    logoBase64: string | null;
  };
  /** The Invoice (type 1) printable settings, as legacy uses for this report. */
  settings: {
    useImages: boolean;
    includeFooter: boolean;
    headerImageBase64: string | null;
    footerImageBase64: string | null;
  };
  schedule: {
    invoiceNumber: number | null;
    invoiceTitle: string | null;
    /** dd/MM/yyyy, the day the report is printed (legacy "Date:"). */
    printDate: string;
    parentName: string | null;
    studentName: string;
    studentId: number;
    className: string | null;
    /** The center's active academic year, as legacy prints it. */
    academicYearTitle: string | null;
    currencyCode: string;
    /** One row per payment of an installment; an unpaid installment is one row. */
    rows: Array<{
      /** dd/MM/yyyy */
      dueDate: string;
      /** Pre-formatted; null on the second and later payment rows of the same installment. */
      amount: string | null;
      paymentDate: string | null;
      paidAmount: string;
      paymentType: string | null;
      receiptNumber: string | null;
      notes: string | null;
      status: 'paid' | 'pending' | 'cancelled' | 'refunded' | 'partlyRefunded';
      /**
       * Active refunds of this installment, printed under the row. Only when it has refunds;
       * Nursery puts them on the installment's last payment row.
       */
      refunds?: Array<{
        /** dd/MM/yyyy */
        refundDate: string;
        /** Pre-formatted, positive; printed in brackets. */
        amount: string;
        paymentType: string | null;
        reason: string | null;
      }> | null;
    }>;
    totalPayable: string;
    totalPaid: string;
    /** Only when the invoice has cancelled installments. */
    cancellation: {
      /** totalPayable - totalPaid: what legacy prints as the balance. */
      balanceBeforeCancellation: string;
      /** The unpaid part of the cancelled installments. */
      cancelledAmount: string;
    } | null;
    /** What is still owed. A refund never changes it. */
    balance: string;
    /** Only when the invoice has active refunds; printed after the balance. */
    refund?: {
      totalRefunded: string;
      /** totalPaid - totalRefunded */
      netPaid: string;
    } | null;
  };
}
