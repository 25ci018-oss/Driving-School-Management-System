import { Printer } from 'lucide-react';
import { formatINR } from '../../utils/format';
import { LPlateMark, ModalSheet } from '../ui';

export function InvoicePreviewModal({ invoice, onClose }) {
  if (!invoice) return null;

  return (
    <ModalSheet
      open={Boolean(invoice)}
      onClose={onClose}
      title={`GST Invoice ${invoice.invoiceNo}`}
      subtitle={`Date: ${invoice.date} • SAC 999293 (Driving Training)`}
    >
      <div className="space-y-4">
        <div className="rounded-xl border-2 border-asphalt bg-white p-4">
          <div className="flex items-start justify-between gap-2 border-b-2 border-paper-line pb-3">
            <div className="flex items-center gap-2">
              <LPlateMark size={30} />
              <div>
                <p className="font-display text-base font-black text-asphalt">
                  FirstGear Driving School
                </p>
                <p className="text-[11px] font-bold text-muted">
                  Kothrud & Baner, Pune • GSTIN: 27AAACF4921M1Z5
                </p>
              </div>
            </div>
            <span
              className={`rounded-md px-2 py-0.5 font-display text-xs font-black uppercase ${
                invoice.status === 'paid'
                  ? 'bg-go text-white'
                  : invoice.status === 'overdue'
                    ? 'bg-lplate text-white'
                    : 'bg-signal text-asphalt'
              }`}
            >
              {invoice.status}
            </span>
          </div>

          <div className="mt-3 text-sm">
            <p className="text-xs font-bold uppercase text-muted">Billed To</p>
            <p className="font-display font-black text-asphalt">{invoice.learnerName}</p>
            <p className="mt-2 text-xs font-bold uppercase text-muted">Service</p>
            <p className="font-bold text-asphalt">{invoice.description}</p>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-paper-line pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Taxable Value</span>
              <span className="font-bold">{formatINR(invoice.baseAmount, { showDecimals: true })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">CGST (9%)</span>
              <span className="font-bold">{formatINR(invoice.cgst, { showDecimals: true })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">SGST (9%)</span>
              <span className="font-bold">{formatINR(invoice.sgst, { showDecimals: true })}</span>
            </div>
            <div className="flex justify-between border-t-2 border-asphalt pt-2 font-display text-lg font-black text-asphalt">
              <span>Total (INR)</span>
              <span>{formatINR(invoice.totalAmount)}</span>
            </div>
          </div>

          <p className="mt-3 text-xs text-muted">Payment Mode: <strong>{invoice.method}</strong></p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print flex w-full items-center justify-center gap-2 rounded-xl border-2 border-asphalt bg-signal px-4 py-3 font-display text-sm font-black text-asphalt shadow-[0_2px_0_#1F2328]"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print / Save as PDF
        </button>
      </div>
    </ModalSheet>
  );
}
