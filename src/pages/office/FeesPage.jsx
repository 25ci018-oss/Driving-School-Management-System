import { useEffect, useState } from 'react';
import { CheckCircle2, FileText, Plus } from 'lucide-react';
import {
  getAllLearners,
  getInvoices,
  markInvoicePaid,
  recordPayment,
} from '../../api';
import { EXTRA_LESSON_FEE } from '../../utils/constants';
import { formatINR } from '../../utils/format';
import {
  ErrorSignState,
  LoadingRoad,
  ModalSheet,
  RoadSignAlert,
} from '../../components/ui';
import { InvoicePreviewModal } from '../../components/shared/InvoicePreviewModal';

export function FeesPage() {
  const [invoices, setInvoices] = useState([]);
  const [learners, setLearners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [toast, setToast] = useState('');

  // New invoice form
  const [learnerId, setLearnerId] = useState('lrn-1');
  const [description, setDescription] = useState('Extra Lesson (1 session)');
  const [amount, setAmount] = useState(String(EXTRA_LESSON_FEE));
  const [method, setMethod] = useState('UPI (GPay)');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [inv, lrn] = await Promise.all([getInvoices(), getAllLearners()]);
      setInvoices(inv);
      setLearners(lrn);
      if (lrn[0]) setLearnerId(lrn[0].id);
    } catch (err) {
      setError(err.message || 'Could not load invoices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleMarkPaid = async (inv) => {
    await markInvoicePaid(inv.id, 'UPI');
    setInvoices((prev) =>
      prev.map((i) => (i.id === inv.id ? { ...i, status: 'paid', method: 'UPI' } : i))
    );
    setToast(`Marked ${inv.invoiceNo} (${formatINR(inv.totalAmount)}) as Paid.`);
  };

  const handleRecord = async (e) => {
    e.preventDefault();
    const learner = learners.find((l) => l.id === learnerId);
    const created = await recordPayment({
      learnerId,
      learnerName: learner?.name || 'Learner',
      description,
      totalAmount: Number(amount),
      method,
    });
    setInvoices((prev) => [created, ...prev]);
    setAddOpen(false);
    setToast(`GST Invoice ${created.invoiceNo} created for ${created.learnerName}.`);
  };

  if (loading) return <LoadingRoad label="Loading fees & GST invoices..." />;
  if (error) return <ErrorSignState message={error} onRetry={load} />;

  const collected = invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + i.totalAmount, 0);
  const due = invoices.filter((i) => i.status !== 'paid').reduce((s, i) => s + i.totalAmount, 0);
  const overdue = invoices.filter((i) => i.status === 'overdue').reduce((s, i) => s + i.totalAmount, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
            INR • 18% GST Included
          </span>
          <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
            Fees & GST Invoices
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border-2 border-asphalt bg-signal px-4 py-2.5 font-display text-sm font-black text-asphalt shadow-[0_2px_0_#1F2328]"
        >
          <Plus className="h-4 w-4" strokeWidth={3} />
          Collect / Extra Lesson
        </button>
      </div>

      {toast && (
        <RoadSignAlert variant="success" title="Payment recorded" onDismiss={() => setToast('')}>
          {toast}
        </RoadSignAlert>
      )}

      {/* Plain Answer Strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="road-card bg-go-tint p-4">
          <p className="font-display text-xs font-black uppercase text-go-dark">Collected</p>
          <p className="mt-1 font-display text-2xl font-black text-asphalt">{formatINR(collected)}</p>
        </div>
        <div className="road-card bg-signal-tint p-4">
          <p className="font-display text-xs font-black uppercase text-asphalt">Pending Due</p>
          <p className="mt-1 font-display text-2xl font-black text-asphalt">{formatINR(due)}</p>
        </div>
        <div className="road-card bg-lplate-tint p-4">
          <p className="font-display text-xs font-black uppercase text-lplate-dark">Overdue</p>
          <p className="mt-1 font-display text-2xl font-black text-asphalt">{formatINR(overdue)}</p>
        </div>
      </div>

      {/* Invoice List */}
      <div className="space-y-2.5">
        {invoices.map((inv) => (
          <div
            key={inv.id}
            className="road-card flex flex-col gap-3 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-black">{inv.invoiceNo}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${
                    inv.status === 'paid'
                      ? 'bg-go-tint text-go-dark'
                      : inv.status === 'overdue'
                        ? 'bg-lplate text-white'
                        : 'bg-signal text-asphalt'
                  }`}
                >
                  {inv.status}
                </span>
              </div>
              <p className="mt-0.5 text-sm font-bold text-asphalt">
                {inv.learnerName} — {inv.description}
              </p>
              <p className="text-xs text-muted">
                {inv.date} • {inv.method} • GST {formatINR(inv.cgst + inv.sgst, { showDecimals: true })}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 font-display text-xl font-black text-asphalt">
                {formatINR(inv.totalAmount)}
              </span>
              {inv.status !== 'paid' && (
                <button
                  type="button"
                  onClick={() => handleMarkPaid(inv)}
                  className="inline-flex items-center gap-1 rounded-lg border-2 border-asphalt bg-go px-3 py-1.5 font-display text-xs font-black text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Mark Paid
                </button>
              )}
              <button
                type="button"
                onClick={() => setPreview(inv)}
                className="inline-flex items-center gap-1 rounded-lg border-2 border-asphalt bg-paper px-3 py-1.5 font-display text-xs font-black text-asphalt hover:bg-signal"
              >
                <FileText className="h-3.5 w-3.5" /> GST Bill
              </button>
            </div>
          </div>
        ))}
      </div>

      <ModalSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Collect Payment / Extra Lesson"
        subtitle="Generates GST invoice (9% CGST + 9% SGST)"
      >
        <form onSubmit={handleRecord} className="space-y-3">
          <div>
            <label className="block font-display text-xs font-extrabold uppercase">Learner</label>
            <select
              value={learnerId}
              onChange={(e) => setLearnerId(e.target.value)}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm font-bold"
            >
              {learners.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-display text-xs font-extrabold uppercase">Description</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-display text-xs font-extrabold uppercase">Amount (INR)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-extrabold uppercase">Mode</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm font-bold"
              >
                <option>UPI (GPay)</option>
                <option>UPI (PhonePe)</option>
                <option>Cash</option>
                <option>Card</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl border-2 border-asphalt bg-signal py-3 font-display text-sm font-black text-asphalt shadow-[0_2px_0_#1F2328]"
          >
            Issue GST Invoice
          </button>
        </form>
      </ModalSheet>

      <InvoicePreviewModal invoice={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
