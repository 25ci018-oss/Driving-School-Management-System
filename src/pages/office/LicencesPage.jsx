import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, FileCheck2, ShieldCheck } from 'lucide-react';
import { getLicences, updateLicenceStage } from '../../api';
import { ErrorSignState, LoadingRoad, RoadSignAlert } from '../../components/ui';

const LICENCE_STAGES = [
  { key: 'll_pending', label: 'LL Pending', badge: 'bg-paper-warm text-asphalt' },
  { key: 'll_applied', label: 'LL Applied', badge: 'bg-signal-tint text-asphalt' },
  { key: 'll_active', label: 'LL Active (30d wait)', badge: 'bg-asphalt text-signal' },
  { key: 'rto_booked', label: 'RTO Slot Booked', badge: 'bg-signal text-asphalt' },
  { key: 'passed', label: 'Track Test Passed', badge: 'bg-go-tint text-go-dark' },
  { key: 'dispatched', label: 'Licence Dispatched', badge: 'bg-go text-white' },
];

export function LicencesPage() {
  const [licences, setLicences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getLicences();
      setLicences(data);
    } catch (err) {
      setError(err.message || 'Could not load licence tracker.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdvance = async (lic) => {
    const idx = LICENCE_STAGES.findIndex((s) => s.key === lic.stage);
    if (idx < 0 || idx >= LICENCE_STAGES.length - 1) return;
    const next = LICENCE_STAGES[idx + 1];
    await updateLicenceStage(lic.id, { stage: next.key });
    setLicences((prev) => prev.map((l) => (l.id === lic.id ? { ...l, stage: next.key } : l)));
    setToast(`${lic.learnerName} moved to ${next.label}.`);
  };

  if (loading) return <LoadingRoad label="Loading RTO licence tracker..." />;
  if (error) return <ErrorSignState message={error} onRetry={load} />;

  return (
    <div className="space-y-4">
      <div>
        <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
          MH-12 / MH-14 RTO
        </span>
        <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
          Licence Tracker
        </h1>
        <p className="text-sm text-muted">
          Track Learner’s Licence, 30-day eligibility, RTO track slots, and permanent dispatch.
        </p>
      </div>

      {toast && (
        <RoadSignAlert variant="success" title="Stage updated" onDismiss={() => setToast('')}>
          {toast}
        </RoadSignAlert>
      )}

      <div className="space-y-3">
        {licences.map((lic) => {
          const idx = LICENCE_STAGES.findIndex((s) => s.key === lic.stage);
          const stage = LICENCE_STAGES[idx] || LICENCE_STAGES[0];
          const next = LICENCE_STAGES[idx + 1];

          return (
            <div key={lic.id} className="road-card bg-white p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-base font-black text-asphalt">
                      {lic.learnerName}
                    </h2>
                    <span className={`rounded-md px-2 py-0.5 font-display text-[11px] font-black ${stage.badge}`}>
                      {stage.label}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-muted">
                    {lic.rto} • {lic.vehicleClass} • {lic.phone}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1 text-xs font-bold text-asphalt">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-go" />
                      LL: {lic.llNumber}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FileCheck2 className="h-3.5 w-3.5 text-asphalt" />
                      Docs: {lic.documentsVerified ? 'Verified' : 'Pending'}
                    </span>
                    {lic.rtoSlotDate && (
                      <span className="rounded bg-signal-tint px-1.5 py-0.5">
                        Slot: {lic.rtoSlotDate}
                      </span>
                    )}
                  </div>
                  {lic.note && <p className="text-xs text-muted">{lic.note}</p>}
                </div>

                {next ? (
                  <button
                    type="button"
                    onClick={() => handleAdvance(lic)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border-2 border-asphalt bg-signal px-3.5 py-2 font-display text-xs font-black text-asphalt shadow-[0_2px_0_#1F2328] hover:bg-signal/90"
                  >
                    Mark: {next.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-go-tint px-3 py-1.5 font-display text-xs font-black text-go-dark">
                    <CheckCircle2 className="h-4 w-4" /> Complete
                  </span>
                )}
              </div>

              {/* 6-step mini road bar */}
              <div className="mt-3 grid grid-cols-6 gap-1">
                {LICENCE_STAGES.map((st, sIdx) => (
                  <div
                    key={st.key}
                    className={`h-2 rounded-full border border-asphalt/30 ${
                      sIdx < idx ? 'bg-go' : sIdx === idx ? 'bg-signal' : 'bg-paper-warm'
                    }`}
                    title={st.label}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
