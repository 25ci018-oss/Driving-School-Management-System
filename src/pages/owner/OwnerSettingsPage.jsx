import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { getSchoolSettings, saveSchoolSettings } from '../../api';
import { ErrorSignState, LoadingRoad, RoadSignAlert } from '../../components/ui';

export function OwnerSettingsPage() {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await getSchoolSettings();
        setForm(res);
      } catch (err) {
        setError(err.message || 'Could not load settings.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaved(false);
    await saveSchoolSettings(form);
    setSaved(true);
  };

  if (loading) return <LoadingRoad label="Loading school settings..." />;
  if (error) return <ErrorSignState message={error} />;

  const field = (key, label, type = 'text') => (
    <div>
      <label className="block font-display text-xs font-extrabold uppercase text-asphalt">
        {label}
      </label>
      <input
        type={type}
        value={form[key]}
        onChange={(e) =>
          setForm((prev) => ({
            ...prev,
            [key]: type === 'number' ? Number(e.target.value) : e.target.value,
          }))
        }
        className="mt-1 w-full rounded-lg border-2 border-asphalt bg-paper px-3 py-2.5 text-sm font-bold"
      />
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
          Owner Only
        </span>
        <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
          School Settings
        </h1>
        <p className="text-sm text-muted">
          Branch details, GSTIN, timings, 3-hour cancel rule, and course prices (INR).
        </p>
      </div>

      {saved && (
        <RoadSignAlert variant="success" title="Settings saved" onDismiss={() => setSaved(false)}>
          Changes saved for your Pune branch demo session.
        </RoadSignAlert>
      )}

      <form onSubmit={handleSave} className="road-card space-y-5 bg-white p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          {field('schoolName', 'School Name')}
          {field('branch', 'Branch Location')}
          {field('gstin', 'GSTIN')}
          {field('rtoCodes', 'RTO Codes')}
          {field('phone', 'Office Phone')}
          {field('email', 'Office Email', 'email')}
        </div>

        <div className="grid gap-3 border-t-2 border-paper-line pt-4 sm:grid-cols-3">
          {field('openTime', 'Open Time', 'time')}
          {field('closeTime', 'Close Time', 'time')}
          {field('cancelPenaltyHours', 'Cancel Penalty Window (hrs)', 'number')}
        </div>

        <div className="border-t-2 border-paper-line pt-4">
          <h2 className="mb-3 font-display text-sm font-black uppercase text-asphalt">
            Course Fees (INR, incl. GST)
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {field('twoWheelerPrice', 'Two-Wheeler (10×30m)', 'number')}
            {field('carLearnerPrice', 'Car Learner (20×45m)', 'number')}
            {field('carLicencePrice', 'Car + Licence', 'number')}
            {field('refresherPrice', 'Refresher (per hr)', 'number')}
            {field('extraLessonPrice', 'Extra Lesson', 'number')}
            {field('gstRatePercent', 'GST Rate (%)', 'number')}
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-asphalt bg-signal px-5 py-3.5 font-display text-sm font-black text-asphalt shadow-[0_3px_0_#1F2328]"
        >
          <Save className="h-4 w-4" />
          Save Settings
        </button>
      </form>
    </div>
  );
}
