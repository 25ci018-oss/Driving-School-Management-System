import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Car,
  FileText,
  IndianRupee,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { getOwnerReport } from '../../api';
import { formatINR } from '../../utils/format';
import { ErrorSignState, LoadingRoad, RoadSignAlert } from '../../components/ui';

export function OwnerOverviewPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await getOwnerReport('month');
        setReport(res);
      } catch (err) {
        setError(err.message || 'Could not load owner summary.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <LoadingRoad label="Preparing owner overview..." />;
  if (error) return <ErrorSignState message={error} />;

  const maxRev = Math.max(...report.series.map((s) => s.revenue), 1);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
            Owner • Plain Answers First
          </span>
          <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
            How is FirstGear doing?
          </h1>
          <p className="text-sm text-muted">
            {report.label} • {report.lessonsCount} lessons • {report.passRate}% RTO pass rate
          </p>
        </div>

        <Link
          to="/owner/reports"
          className="inline-flex items-center gap-2 rounded-xl border-2 border-asphalt bg-signal px-4 py-2.5 font-display text-sm font-black text-asphalt shadow-[0_2px_0_#1F2328]"
        >
          <FileText className="h-4 w-4" />
          Reports (CSV / PDF)
        </Link>
      </div>

      {/* Breakdown alert if active */}
      {report.activeBreakdowns?.length > 0 && (
        <RoadSignAlert
          variant="danger"
          title={`${report.activeBreakdowns.length} Active Breakdown Alert`}
          action={
            <Link
              to="/office/vehicles"
              className="inline-block rounded-lg border-2 border-asphalt bg-white px-3 py-1 font-display text-xs font-black text-asphalt"
            >
              Open Vehicles
            </Link>
          }
        >
          {report.activeBreakdowns[0].plate} — {report.activeBreakdowns[0].issue} (
          {report.activeBreakdowns[0].location})
        </RoadSignAlert>
      )}

      {/* PLAIN ANSWERS FIRST: Earned, Due, At Risk */}
      <section className="grid gap-3.5 md:grid-cols-3">
        <div className="road-card bg-go p-5 text-white">
          <p className="font-display text-xs font-black uppercase tracking-wider text-white/85">
            Earned this month
          </p>
          <p className="mt-1 font-display text-3xl font-black sm:text-4xl">
            {formatINR(report.earned)}
          </p>
          <p className="mt-2 text-xs font-bold text-white/90">
            Money already collected in bank / UPI / cash.
          </p>
        </div>

        <div className="road-card bg-signal p-5 text-asphalt">
          <p className="font-display text-xs font-black uppercase tracking-wider text-asphalt/80">
            Still due
          </p>
          <p className="mt-1 font-display text-3xl font-black sm:text-4xl">
            {formatINR(report.due)}
          </p>
          <p className="mt-2 text-xs font-bold text-asphalt/85">
            Balance instalments waiting before RTO slots.
          </p>
        </div>

        <div className="road-card bg-asphalt p-5 text-white">
          <p className="flex items-center gap-1 font-display text-xs font-black uppercase tracking-wider text-signal">
            <AlertTriangle className="h-3.5 w-3.5" /> At risk
          </p>
          <p className="mt-1 font-display text-3xl font-black text-white sm:text-4xl">
            {formatINR(report.atRisk)}
          </p>
          <p className="mt-2 text-xs font-bold text-white/85">
            {report.overdueCount} overdue bill(s) • {report.issueVehicles} vehicle(s) needing fix.
          </p>
        </div>
      </section>

      {/* Lightweight Inline SVG Revenue Chart + Quick Office Jump */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="road-card bg-white p-4 sm:p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-black text-asphalt">
              Weekly Collections ({report.label})
            </h2>
            <span className="text-xs font-bold text-muted">INR</span>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3 pt-4" role="img" aria-label="Weekly revenue bar chart">
            {report.series.map((bar) => {
              const pct = Math.max(12, Math.round((bar.revenue / maxRev) * 100));
              return (
                <div key={bar.label} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="font-display text-[11px] font-black text-asphalt">
                    {formatINR(bar.revenue)}
                  </span>
                  <div className="flex h-36 w-full max-w-[68px] items-end rounded-lg bg-paper-warm p-1">
                    <div
                      className="w-full rounded-md border-2 border-asphalt bg-signal transition-all"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="font-display text-xs font-extrabold text-muted">
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Jump Links to All Office Screens */}
        <section className="road-card bg-white p-4 sm:p-5 lg:col-span-5">
          <h2 className="font-display text-base font-black text-asphalt">Quick Office Links</h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {[
              { to: '/office/schedule', label: 'Scheduler', sub: `${report.lessonsCount} mo lessons`, icon: Calendar },
              { to: '/office/enquiries', label: 'Enquiries', sub: `${report.openEnquiries} open`, icon: Users },
              { to: '/office/licences', label: 'Licences', sub: `${report.pendingLicences} active`, icon: ShieldCheck },
              { to: '/office/vehicles', label: 'Vehicles', sub: `${report.issueVehicles} need fix`, icon: Car },
              { to: '/office/fees', label: 'Fees & GST', sub: `${formatINR(report.due)} due`, icon: IndianRupee },
              { to: '/owner/settings', label: 'Settings', sub: 'Prices & GST', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex flex-col justify-between rounded-xl border-2 border-paper-line bg-paper p-3 hover:border-asphalt hover:bg-signal-tint"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="h-4 w-4 text-asphalt" />
                    <ArrowRight className="h-3.5 w-3.5 text-muted" />
                  </div>
                  <div className="mt-2">
                    <p className="font-display text-sm font-black text-asphalt">{item.label}</p>
                    <p className="text-[11px] font-bold text-muted">{item.sub}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
