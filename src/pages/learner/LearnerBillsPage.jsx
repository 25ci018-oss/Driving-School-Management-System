import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, FileText, IndianRupee } from 'lucide-react';
import { getInvoices } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { EXTRA_LESSON_FEE } from '../../utils/constants';
import { formatINR } from '../../utils/format';
import { ErrorSignState, LoadingRoad, RoadSignAlert } from '../../components/ui';
import { InvoicePreviewModal } from '../../components/shared/InvoicePreviewModal';

export function LearnerBillsPage({ learnerIdOverride, readOnly = false }) {
  const { user } = useAuth();
  const learnerId = learnerIdOverride || user?.learnerId || user?.childLearnerId || 'lrn-1';

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getInvoices(learnerId);
      setInvoices(data);
    } catch (err) {
      setError(err.message || 'Could not load bills.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [learnerId]);

  if (loading) return <LoadingRoad label="Loading GST bills..." />;
  if (error) return <ErrorSignState message={error} onRetry={load} />;

  const paid = invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + i.totalAmount, 0);
  const due = invoices.filter((i) => i.status !== 'paid').reduce((s, i) => s + i.totalAmount, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          {readOnly && (
            <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
              Parent View Only
            </span>
          )}
          <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
            {readOnly ? "Child's Payments & Bills" : 'Bills & GST Invoices'}
          </h1>
          <p className="text-sm text-muted">
            All amounts in INR (incl. 18% GST). Extra lesson fee: {formatINR(EXTRA_LESSON_FEE)}.
          </p>
        </div>
      </div>

      {/* Plain Summary Strip */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="road-card flex items-center justify-between bg-go-tint p-4">
          <div>
            <p className="font-display text-xs font-black uppercase tracking-wider text-go-dark">
              Total Paid
            </p>
            <p className="font-display text-2xl font-black text-asphalt">{formatINR(paid)}</p>
          </div>
          <CheckCircle2 className="h-8 w-8 text-go" aria-hidden="true" />
        </div>

        <div
          className={`road-card flex items-center justify-between p-4 ${
            due > 0 ? 'bg-signal-tint' : 'bg-white'
          }`}
        >
          <div>
            <p className="font-display text-xs font-black uppercase tracking-wider text-asphalt">
              Balance Due
            </p>
            <p className="font-display text-2xl font-black text-asphalt">
              {due > 0 ? formatINR(due) : 'All Clear'}
            </p>
          </div>
          <IndianRupee className="h-8 w-8 text-asphalt" aria-hidden="true" />
        </div>
      </div>

      {due > 0 && (
        <RoadSignAlert variant="warning" title="Balance due before RTO test booking">
          Please pay <strong>{formatINR(due)}</strong> via UPI, Cash, or Card at the Kothrud/Baner
          office desk to keep your RTO test slot active.
        </RoadSignAlert>
      )}

      {/* Invoice List */}
      <div className="space-y-3">
        {invoices.map((inv) => (
          <div
            key={inv.id}
            className="road-card flex flex-col gap-3 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-black text-asphalt">{inv.invoiceNo}</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    inv.status === 'paid'
                      ? 'bg-go-tint text-go-dark'
                      : 'bg-signal-tint text-asphalt'
                  }`}
                >
                  {inv.status === 'paid' ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <Clock className="h-3 w-3" />
                  )}
                  {inv.status === 'paid' ? 'Paid' : inv.status === 'overdue' ? 'Overdue' : 'Due'}
                </span>
              </div>
              <p className="mt-1 text-sm font-bold text-asphalt">{inv.description}</p>
              <p className="text-xs text-muted">
                {inv.date} • {inv.method}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <p className="font-display text-xl font-black text-asphalt">
                {formatINR(inv.totalAmount)}
              </p>
              <button
                type="button"
                onClick={() => setSelected(inv)}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-asphalt bg-paper px-3 py-2 font-display text-xs font-black text-asphalt hover:bg-signal"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                GST Bill
              </button>
            </div>
          </div>
        ))}
      </div>

      <InvoicePreviewModal invoice={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
