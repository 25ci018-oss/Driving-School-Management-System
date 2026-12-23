import { useEffect, useState } from 'react';
import { CheckCircle2, Wrench } from 'lucide-react';
import {
  getVehiclesFleet,
  resolveBreakdown,
  updateVehicleHealth,
} from '../../api';
import {
  ErrorSignState,
  LoadingRoad,
  NumberPlate,
  RoadSignAlert,
} from '../../components/ui';

export function VehiclesPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getVehiclesFleet();
      setData(res);
    } catch (err) {
      setError(err.message || 'Could not load vehicles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSetHealth = async (veh, health) => {
    const notes = {
      good: 'Checked & road ready',
      service_soon: 'Service scheduled soon',
      issue: 'Held for inspection',
    };
    await updateVehicleHealth(veh.id, health, notes[health]);
    setToast(`${veh.plate} marked as ${health === 'good' ? 'Road ready' : health === 'service_soon' ? 'Service soon' : 'Needs fix'}.`);
    load();
  };

  const handleResolve = async (brkId) => {
    await resolveBreakdown(brkId);
    setToast('Breakdown resolved — vehicle returned to Road ready.');
    load();
  };

  if (loading) return <LoadingRoad label="Checking fleet status..." />;
  if (error) return <ErrorSignState message={error} onRetry={load} />;

  const activeBreakdowns = (data?.breakdowns || []).filter((b) => !b.resolved);

  return (
    <div className="space-y-4">
      <div>
        <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
          Fleet Health
        </span>
        <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
          Vehicles ({data.vehicles.length})
        </h1>
        <p className="text-sm text-muted">
          Number-plate view with live health light and breakdown alerts.
        </p>
      </div>

      {toast && (
        <RoadSignAlert variant="success" title="Fleet updated" onDismiss={() => setToast('')}>
          {toast}
        </RoadSignAlert>
      )}

      {/* Live Instructor Breakdown Alerts */}
      {activeBreakdowns.map((b) => (
        <RoadSignAlert
          key={b.id}
          variant="danger"
          title={`BREAKDOWN ALERT — ${b.plate} (${b.model})`}
          action={
            <button
              type="button"
              onClick={() => handleResolve(b.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-asphalt bg-white px-3 py-1.5 font-display text-xs font-black text-asphalt hover:bg-go-tint"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-go" /> Mark Resolved
            </button>
          }
        >
          Reported by <strong>{b.instructorName}</strong> at {b.reportedAt} ({b.location}):{' '}
          <strong>{b.issue}</strong>
        </RoadSignAlert>
      ))}

      {/* Number-Plate Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data.vehicles.map((veh) => {
          const inst = data.instructors.find((i) => i.id === veh.assignedInstructorId);
          return (
            <div key={veh.id} className="road-card flex flex-col justify-between bg-white p-4">
              <div>
                <NumberPlate plate={veh.plate} health={veh.health} size="md" />
                <h2 className="mt-3 font-display text-lg font-black text-asphalt">{veh.model}</h2>
                <p className="text-xs font-bold text-muted">
                  {veh.type === 'two-wheeler' ? 'Two-Wheeler' : 'Car'} • {veh.transmission} •{' '}
                  {veh.fuel}
                </p>
                <p className="mt-2 rounded-lg bg-paper-warm px-2.5 py-2 text-xs font-bold text-asphalt">
                  {veh.healthNote}
                </p>
                <div className="mt-2.5 flex items-center justify-between text-xs text-muted">
                  <span>Trainer: <strong className="text-asphalt">{inst?.name || 'Pool'}</strong></span>
                  <span className="inline-flex items-center gap-1">
                    <Wrench className="h-3 w-3" /> Due {veh.nextServiceDate}
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-1.5 border-t border-paper-line pt-3">
                {[
                  { key: 'good', label: 'Ready' },
                  { key: 'service_soon', label: 'Service' },
                  { key: 'issue', label: 'Hold' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleSetHealth(veh, opt.key)}
                    className={`rounded-lg border-2 py-1.5 font-display text-[11px] font-black ${
                      veh.health === opt.key
                        ? opt.key === 'good'
                          ? 'border-asphalt bg-go text-white'
                          : opt.key === 'service_soon'
                            ? 'border-asphalt bg-signal text-asphalt'
                            : 'border-asphalt bg-lplate text-white'
                        : 'border-paper-line bg-paper text-asphalt hover:border-asphalt'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
