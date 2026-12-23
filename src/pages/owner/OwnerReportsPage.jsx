import { useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { getOwnerReport } from '../../api';
import { formatINR } from '../../utils/format';
import { ErrorSignState, LoadingRoad } from '../../components/ui';

export function OwnerReportsPage() {
  const [period, setPeriod] = useState('today'); // 'today' | 'week' | 'month'
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getOwnerReport(period);
        setReport(res);
      } catch (err) {
        setError(err.message || 'Could not load report.');
      } finally {
        setLoading(false);
      }
    })();
  }, [period]);

  const handleExportCSV = () => {
    if (!report) return;
    const header = ['Item', 'Count', 'Amount (INR)', 'Status'];
    const lines = report.rows.map((r) => [
      `"${r.item}"`,
      r.count,
      r.amount,
      `"${r.status}"`,
    ]);
    lines.push(['"TOTAL EARNED"', '', report.earned, '""']);
    lines.push(['"STILL DUE"', '', report.due, '""']);
    const csv = [header.join(','), ...lines.map((l) => l.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `firstgear-report-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
            Owner Reports
          </span>
          <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
            Today, Week & Month
          </h1>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={!report}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-asphalt bg-white px-3.5 py-2.5 font-display text-xs font-black text-asphalt hover:bg-signal"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={!report}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-asphalt bg-signal px-3.5 py-2.5 font-display text-xs font-black text-asphalt shadow-[0_2px_0_#1F2328]"
          >
            <Printer className="h-4 w-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Period Toggle */}
      <div className="no-print inline-flex rounded-xl border-2 border-asphalt bg-paper-warm p-1">
        {[
          { key: 'today', label: 'Today' },
          { key: 'week', label: 'This Week' },
          { key: 'month', label: 'This Month' },
        ].map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setPeriod(p.key)}
            className={`rounded-lg px-4 py-2 font-display text-xs font-black ${
              period === p.key ? 'bg-asphalt text-signal' : 'text-asphalt hover:bg-white'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingRoad label={`Loading ${period} report...`} />
      ) : error ? (
        <ErrorSignState message={error} />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="road-card bg-go-tint p-4">
              <p className="font-display text-xs font-black uppercase text-go-dark">Earned</p>
              <p className="mt-1 font-display text-2xl font-black text-asphalt">
                {formatINR(report.earned)}
              </p>
            </div>
            <div className="road-card bg-signal-tint p-4">
              <p className="font-display text-xs font-black uppercase text-asphalt">Due</p>
              <p className="mt-1 font-display text-2xl font-black text-asphalt">
                {formatINR(report.due)}
              </p>
            </div>
            <div className="road-card bg-white p-4">
              <p className="font-display text-xs font-black uppercase text-muted">Lessons</p>
              <p className="mt-1 font-display text-2xl font-black text-asphalt">
                {report.lessonsCount} ({report.passRate}% pass)
              </p>
            </div>
          </div>

          {/* Breakdown Table */}
          <div className="road-card overflow-hidden bg-white">
            <div className="border-b-2 border-asphalt bg-asphalt px-4 py-2.5 text-white">
              <h2 className="font-display text-sm font-black text-signal">
                Breakdown — {report.label}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-paper-line bg-paper-warm text-xs font-black uppercase text-muted">
                  <tr>
                    <th className="px-4 py-2.5">Item</th>
                    <th className="px-4 py-2.5">Count</th>
                    <th className="px-4 py-2.5">Amount</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-line">
                  {report.rows.map((row) => (
                    <tr key={row.item}>
                      <td className="px-4 py-3 font-bold text-asphalt">{row.item}</td>
                      <td className="px-4 py-3 font-bold">{row.count}</td>
                      <td className="px-4 py-3 font-display font-black text-asphalt">
                        {formatINR(row.amount)}
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-muted">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
