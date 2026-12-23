import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Minus, Plus, Save } from 'lucide-react';
import { getRecentSkillNotes, saveLessonSkillRatings } from '../../api';
import { RoadSignAlert } from '../../components/ui';

const SKILLS = [
  { key: 'steering', label: 'Steering' },
  { key: 'clutch', label: 'Clutch & Gears' },
  { key: 'braking', label: 'Braking' },
  { key: 'traffic', label: 'Traffic Sense' },
  { key: 'parking', label: 'Parking' },
  { key: 'slopes', label: 'Slope Starts' },
];

const QUICK_TAGS = [
  'Smooth clutch',
  'Needs mirror checks',
  'Good lane hold',
  'Practice reverse-S',
  'Great roundabout entry',
  'Brake gently',
];

function ratingLabel(val) {
  if (val >= 80) return { text: 'Strong', color: '#1E8E5A' };
  if (val >= 55) return { text: 'Getting there', color: '#FFC400' };
  return { text: 'Needs practice', color: '#D7262B' };
}

/**
 * Large semicircular speedometer-style SVG gauge dial usable comfortably with one thumb.
 */
function SkillGaugeDial({ label, value, onChange }) {
  const status = ratingLabel(value);
  // Semicircle path length ≈ π * r = 3.14159 * 64 ≈ 201
  const r = 64;
  const semi = Math.PI * r;
  const filled = (value / 100) * semi;
  // Needle angle from -90deg (left) to +90deg (right)
  const angleDeg = -90 + (value / 100) * 180;

  const bump = (delta) => {
    onChange(Math.max(0, Math.min(100, value + delta)));
  };

  return (
    <div className="road-card flex flex-col items-center bg-white p-4">
      <p className="font-display text-sm font-black uppercase tracking-wide text-asphalt">
        {label}
      </p>

      <div className="relative mt-1 w-full max-w-[190px]">
        <svg viewBox="0 0 180 105" className="w-full" aria-hidden="true">
          {/* Background track arc */}
          <path
            d="M 26 90 A 64 64 0 0 1 154 90"
            fill="none"
            stroke="#ECEBE3"
            strokeWidth="16"
            strokeLinecap="round"
          />
          {/* Value arc */}
          <path
            d="M 26 90 A 64 64 0 0 1 154 90"
            fill="none"
            stroke={status.color}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${semi}`}
          />
          {/* Needle */}
          <g transform={`translate(90, 90) rotate(${angleDeg})`}>
            <line x1="0" y1="0" x2="0" y2="-48" stroke="#1F2328" strokeWidth="4" strokeLinecap="round" />
            <circle cx="0" cy="0" r="8" fill="#1F2328" />
            <circle cx="0" cy="0" r="3.5" fill="#FFC400" />
          </g>
        </svg>
        <div className="-mt-1 text-center">
          <span className="font-display text-2xl font-black text-asphalt">{value}%</span>
          <span className="block text-[11px] font-bold text-muted">{status.text}</span>
        </div>
      </div>

      {/* Big One-Thumb Controls */}
      <div className="mt-3 flex w-full items-center gap-2">
        <button
          type="button"
          onClick={() => bump(-10)}
          aria-label={`Decrease ${label}`}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-asphalt bg-paper text-asphalt active:bg-signal"
        >
          <Minus className="h-5 w-5" strokeWidth={3} />
        </button>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={`${label} score slider`}
          className="h-3 flex-1 cursor-pointer accent-[#1F2328]"
        />
        <button
          type="button"
          onClick={() => bump(10)}
          aria-label={`Increase ${label}`}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-asphalt bg-signal text-asphalt active:bg-signal-dark"
        >
          <Plus className="h-5 w-5" strokeWidth={3} />
        </button>
      </div>
    </div>
  );
}

export function SkillDialsPage() {
  const [params] = useSearchParams();
  const initialLearner = params.get('learner') || 'Aarav Kulkarni';
  const learnerId = params.get('learnerId') || 'lrn-1';
  const lessonId = params.get('lessonId') || 'les-7';

  const [ratings, setRatings] = useState({
    steering: 80,
    clutch: 65,
    braking: 75,
    traffic: 60,
    parking: 55,
    slopes: 60,
  });
  const [selectedTags, setSelectedTags] = useState(['Smooth clutch']);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [recent, setRecent] = useState(() => getRecentSkillNotes());

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg('');
    try {
      const saved = await saveLessonSkillRatings({
        learnerId,
        learnerName: initialLearner,
        lessonId,
        ratings,
        note: note.trim(),
        tags: selectedTags,
      });
      setRecent((prev) => [saved, ...prev].slice(0, 5));
      setSavedMsg(`Skill ratings saved for ${initialLearner}. Visible on Learner & Parent screens.`);
      setNote('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
            One-Thumb Rating Dials
          </span>
          <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
            {initialLearner}
          </h1>
          <p className="text-sm text-muted">
            Tap big + / − buttons or slide with one thumb right after the lesson.
          </p>
        </div>
      </div>

      {savedMsg && (
        <RoadSignAlert variant="success" title="Notes saved" onDismiss={() => setSavedMsg('')}>
          {savedMsg}
        </RoadSignAlert>
      )}

      {/* 6 Large Gauge Dials */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {SKILLS.map((sk) => (
          <SkillGaugeDial
            key={sk.key}
            label={sk.label}
            value={ratings[sk.key]}
            onChange={(val) => setRatings((prev) => ({ ...prev, [sk.key]: val }))}
          />
        ))}
      </div>

      {/* Quick Tags + Note */}
      <section className="road-card space-y-3 bg-white p-4">
        <p className="font-display text-xs font-black uppercase tracking-wider text-asphalt">
          Quick Feedback Tags
        </p>
        <div className="flex flex-wrap gap-2">
          {QUICK_TAGS.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`min-h-[40px] rounded-xl border-2 px-3 py-1.5 text-xs font-bold ${
                  active
                    ? 'border-asphalt bg-asphalt text-signal'
                    : 'border-paper-line bg-paper text-asphalt'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Short note for next lesson (e.g. practice Law College Road slope)..."
          className="w-full rounded-xl border-2 border-asphalt bg-paper px-3 py-2.5 text-sm"
        />

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border-2 border-asphalt bg-signal px-5 py-3 font-display text-sm font-black text-asphalt shadow-[0_3px_0_#1F2328] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Lesson Notes & Ratings'}
        </button>
      </section>

      {recent.length > 0 && (
        <section className="road-card-soft bg-white p-4">
          <h2 className="font-display text-xs font-black uppercase tracking-wider text-muted">
            Recently Saved
          </h2>
          <div className="mt-2 space-y-2">
            {recent.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-paper-warm px-3 py-2 text-xs font-bold"
              >
                <span>{r.learnerName} • {r.date}</span>
                <span className="text-muted">{r.tags?.join(', ') || r.note || 'Ratings saved'}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
