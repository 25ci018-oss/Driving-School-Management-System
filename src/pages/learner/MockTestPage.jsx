import { useState } from 'react';
import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { getMockTestHistory, saveMockTestResult } from '../../api';
import { RoadSignAlert } from '../../components/ui';

// Crisp custom Indian RTO road-sign SVGs
function RoadSignSvg({ type }) {
  switch (type) {
    case 'stop':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <polygon points="36,8 84,8 112,36 112,84 84,112 36,112 8,84 8,36" fill="#D7262B" stroke="#1F2328" strokeWidth="4" />
          <polygon points="40,14 80,14 106,40 106,80 80,106 40,106 14,80 14,40" fill="none" stroke="#FFF" strokeWidth="3" />
          <text x="60" y="69" textAnchor="middle" fill="#FFF" fontSize="24" fontWeight="900" fontFamily="Overpass, sans-serif">STOP</text>
        </svg>
      );
    case 'give-way':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <polygon points="10,16 110,16 60,106" fill="#FFF" stroke="#D7262B" strokeWidth="10" strokeLinejoin="round" />
          <text x="60" y="49" textAnchor="middle" fill="#1F2328" fontSize="13" fontWeight="900" fontFamily="Overpass, sans-serif">GIVE</text>
          <text x="60" y="65" textAnchor="middle" fill="#1F2328" fontSize="13" fontWeight="900" fontFamily="Overpass, sans-serif">WAY</text>
        </svg>
      );
    case 'no-entry':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <circle cx="60" cy="60" r="50" fill="#D7262B" stroke="#1F2328" strokeWidth="4" />
          <rect x="22" y="49" width="76" height="22" rx="3" fill="#FFF" />
        </svg>
      );
    case 'speed-40':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <circle cx="60" cy="60" r="48" fill="#FFF" stroke="#D7262B" strokeWidth="10" />
          <text x="60" y="72" textAnchor="middle" fill="#1F2328" fontSize="36" fontWeight="900" fontFamily="Overpass, sans-serif">40</text>
        </svg>
      );
    case 'no-u-turn':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <circle cx="60" cy="60" r="48" fill="#FFF" stroke="#D7262B" strokeWidth="10" />
          <path d="M44 82 V48 A16 16 0 0 1 76 48 V70" fill="none" stroke="#1F2328" strokeWidth="8" strokeLinecap="round" />
          <polygon points="66,64 86,64 76,82" fill="#1F2328" />
          <line x1="28" y1="28" x2="92" y2="92" stroke="#D7262B" strokeWidth="8" />
        </svg>
      );
    case 'no-horn':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <circle cx="60" cy="60" r="48" fill="#FFF" stroke="#D7262B" strokeWidth="10" />
          <path d="M32 62 H54 L78 44 V78 L54 62 Z" fill="#1F2328" />
          <line x1="28" y1="28" x2="92" y2="92" stroke="#D7262B" strokeWidth="8" />
        </svg>
      );
    case 'school':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <polygon points="60,12 110,102 10,102" fill="#FFF" stroke="#D7262B" strokeWidth="10" strokeLinejoin="round" />
          <circle cx="52" cy="54" r="6" fill="#1F2328" />
          <path d="M44 86 L50 62 L58 68 L64 86" stroke="#1F2328" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="68" cy="60" r="4.5" fill="#1F2328" />
          <line x1="68" y1="65" x2="72" y2="86" stroke="#1F2328" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'zebra':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <polygon points="60,12 110,102 10,102" fill="#FFF" stroke="#D7262B" strokeWidth="10" strokeLinejoin="round" />
          <circle cx="60" cy="48" r="6" fill="#1F2328" />
          <path d="M52 78 L58 56 L66 64 L68 78" stroke="#1F2328" strokeWidth="5" fill="none" strokeLinecap="round" />
          <rect x="34" y="84" width="12" height="6" fill="#1F2328" />
          <rect x="54" y="84" width="12" height="6" fill="#1F2328" />
          <rect x="74" y="84" width="12" height="6" fill="#1F2328" />
        </svg>
      );
    case 'roundabout':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <polygon points="60,12 110,102 10,102" fill="#FFF" stroke="#D7262B" strokeWidth="10" strokeLinejoin="round" />
          <circle cx="60" cy="70" r="18" fill="none" stroke="#1F2328" strokeWidth="5" strokeDasharray="18 10" />
          <polygon points="54,50 66,46 62,58" fill="#1F2328" />
        </svg>
      );
    case 'no-parking':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <circle cx="60" cy="60" r="48" fill="#1D4ED8" stroke="#D7262B" strokeWidth="10" />
          <text x="60" y="75" textAnchor="middle" fill="#FFF" fontSize="42" fontWeight="900" fontFamily="Overpass, sans-serif">P</text>
          <line x1="28" y1="28" x2="92" y2="92" stroke="#D7262B" strokeWidth="8" />
        </svg>
      );
    case 'compulsory-left':
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <circle cx="60" cy="60" r="48" fill="#1D4ED8" stroke="#1F2328" strokeWidth="4" />
          <path d="M84 60 H42 M54 44 L36 60 L54 76" fill="none" stroke="#FFF" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'steep-up':
    default:
      return (
        <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
          <polygon points="60,12 110,102 10,102" fill="#FFF" stroke="#D7262B" strokeWidth="10" strokeLinejoin="round" />
          <polygon points="30,90 90,90 90,62" fill="#1F2328" />
        </svg>
      );
  }
}

const QUESTIONS = [
  {
    sign: 'stop',
    prompt: 'What must you do at this octagon red sign?',
    options: ['Slow down and honk', 'Come to a complete stop before the line', 'Stop only if police are nearby'],
    answer: 1,
    tip: 'Always come to a full stop, check both ways, then move when safe.',
  },
  {
    sign: 'give-way',
    prompt: 'This inverted triangle sign tells you to:',
    options: ['Give way to traffic on the main road', 'Overtake quickly', 'Park on the left'],
    answer: 0,
    tip: 'Give way (yield) to vehicles already on the road you are joining.',
  },
  {
    sign: 'no-entry',
    prompt: 'What does this sign mean?',
    options: ['Speed bump ahead', 'No Entry for vehicles', 'Toll booth ahead'],
    answer: 1,
    tip: 'Do not enter this lane or road from this direction — usually one-way traffic.',
  },
  {
    sign: 'speed-40',
    prompt: 'What does the number inside this red circle mean?',
    options: ['Minimum speed 40 km/h', 'Maximum speed limit 40 km/h', '40 metres to next turn'],
    answer: 1,
    tip: 'Mandatory red-circle speed signs always show the maximum legal speed.',
  },
  {
    sign: 'no-u-turn',
    prompt: 'Can you take a U-turn after passing this sign?',
    options: ['Yes, during morning hours', 'No, U-turn is prohibited', 'Only for two-wheelers'],
    answer: 1,
    tip: 'U-turn is banned here for all vehicles to prevent congestion and crashes.',
  },
  {
    sign: 'no-horn',
    prompt: 'Where do you usually see this sign in Pune?',
    options: ['Outside hospitals and schools (Silent zone)', 'On highways', 'Inside petrol pumps only'],
    answer: 0,
    tip: 'Do not honk in silent zones like hospitals, courts, and schools.',
  },
  {
    sign: 'school',
    prompt: 'What does this warning triangle show?',
    options: ['Pedestrian market', 'School ahead — slow down', 'Bus stop only'],
    answer: 1,
    tip: 'Reduce speed and watch carefully for children crossing.',
  },
  {
    sign: 'zebra',
    prompt: 'A pedestrian steps onto a zebra crossing ahead. You should:',
    options: ['Honk to clear them', 'Stop and let them cross safely', 'Switch to high beam'],
    answer: 1,
    tip: 'Pedestrians always have the right of way at a zebra crossing.',
  },
  {
    sign: 'roundabout',
    prompt: 'At a roundabout, who gets priority first?',
    options: ['Traffic coming from your right already in the circle', 'Vehicles honking loudest', 'Heavy trucks only'],
    answer: 0,
    tip: 'Yield to traffic approaching from your right inside the roundabout.',
  },
  {
    sign: 'no-parking',
    prompt: 'What does a blue circle with red border and single slash mean?',
    options: ['Parking allowed for 1 hour', 'No Parking', 'Petrol pump closed'],
    answer: 1,
    tip: 'A single red slash means No Parking (quick drop-off OK). An X means No Stopping.',
  },
  {
    sign: 'compulsory-left',
    prompt: 'This blue mandatory circle requires you to:',
    options: ['Turn left compulsorily', 'Left turn prohibited', 'Parking on left'],
    answer: 0,
    tip: 'Solid blue circles tell you what you MUST do.',
  },
  {
    sign: 'steep-up',
    prompt: 'Before climbing a steep hill shown by this sign, you should:',
    options: ['Shift to a lower gear for better torque', 'Coast in neutral', 'Keep foot off brakes completely'],
    answer: 0,
    tip: 'Use 1st or 2nd gear so the car has steady power — just like Law College Road slope practice.',
  },
];

const PASS_MARK = 8;

export function MockTestPage() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [history, setHistory] = useState(() => getMockTestHistory());

  const current = QUESTIONS[index];
  const isCorrect = selected === current.answer;

  const handleSelect = (optIdx) => {
    if (selected !== null) return;
    setSelected(optIdx);
    if (optIdx === current.answer) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (index + 1 >= QUESTIONS.length) {
      const finalScore = score;
      const updated = saveMockTestResult({
        score: finalScore,
        total: QUESTIONS.length,
        passed: finalScore >= PASS_MARK,
      });
      setHistory(updated);
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
            MH-12 / MH-14 RTO Prep
          </span>
          <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
            Mock Road-Sign Test
          </h1>
          <p className="text-sm text-muted">
            Score {PASS_MARK} of {QUESTIONS.length} or higher to be ready for your Learner’s Licence test.
          </p>
        </div>
        <span className="rounded-lg border-2 border-asphalt bg-signal-tint px-3 py-1.5 font-display text-sm font-black text-asphalt">
          Score: {score} / {QUESTIONS.length}
        </span>
      </div>

      {!finished ? (
        <section className="road-card bg-white p-4 sm:p-6">
          {/* Progress */}
          <div className="flex items-center justify-between text-xs font-bold text-muted">
            <span>Question {index + 1} of {QUESTIONS.length}</span>
            <span>{Math.round(((index + 1) / QUESTIONS.length) * 100)}%</span>
          </div>
          <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full border-2 border-asphalt bg-paper-warm">
            <div
              className="h-full bg-signal transition-all"
              style={{ width: `${((index + 1) / QUESTIONS.length) * 100}%` }}
            />
          </div>

          {/* Road Sign + Question */}
          <div className="mt-5 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <div className="flex h-36 w-36 shrink-0 items-center justify-center rounded-2xl border-2 border-paper-line bg-paper-warm">
              <RoadSignSvg type={current.sign} />
            </div>
            <div className="flex-1">
              <h2 className="font-display text-xl font-black leading-snug text-asphalt">
                {current.prompt}
              </h2>
              <p className="mt-1 text-xs font-bold text-muted">Tap the correct answer below.</p>
            </div>
          </div>

          {/* Answer Options */}
          <div className="mt-5 space-y-2.5">
            {current.options.map((opt, optIdx) => {
              let style = 'border-asphalt bg-paper hover:bg-signal-tint';
              if (selected !== null) {
                if (optIdx === current.answer) {
                  style = 'border-go bg-go-tint text-asphalt';
                } else if (optIdx === selected) {
                  style = 'border-lplate bg-lplate-tint text-asphalt';
                } else {
                  style = 'border-paper-line bg-white opacity-60';
                }
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={selected !== null}
                  onClick={() => handleSelect(optIdx)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3.5 text-left text-sm font-bold transition-colors ${style}`}
                >
                  <span>{opt}</span>
                  {selected !== null && optIdx === current.answer && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-go" aria-hidden="true" />
                  )}
                  {selected === optIdx && optIdx !== current.answer && (
                    <XCircle className="h-5 w-5 shrink-0 text-lplate" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="mt-4 space-y-3">
              <RoadSignAlert
                variant={isCorrect ? 'success' : 'danger'}
                title={isCorrect ? 'Correct! Well done.' : 'Not quite right'}
              >
                {current.tip}
              </RoadSignAlert>
              <button
                type="button"
                onClick={handleNext}
                className="w-full rounded-xl border-2 border-asphalt bg-asphalt px-5 py-3 font-display text-sm font-black text-signal hover:bg-asphalt-light"
              >
                {index + 1 >= QUESTIONS.length ? 'See Final Score' : 'Next Sign →'}
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="road-card bg-white p-6 text-center">
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-asphalt ${
              score >= PASS_MARK ? 'bg-go text-white' : 'bg-signal text-asphalt'
            }`}
          >
            <Award className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="mt-3 font-display text-2xl font-black text-asphalt">
            You scored {score} / {QUESTIONS.length}
          </h2>
          <p className="mt-1 text-sm font-bold text-muted">
            {score >= PASS_MARK
              ? 'PASS! You are ready for the Pune RTO Learner’s Licence sign test.'
              : `Almost there — aim for ${PASS_MARK}/${QUESTIONS.length}. Try once more!`}
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-asphalt bg-signal px-5 py-3 font-display text-sm font-black text-asphalt shadow-[0_2px_0_#1F2328]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Take Test Again
          </button>
        </section>
      )}

      {/* Past Attempts */}
      <section className="road-card-soft bg-white p-4">
        <h3 className="font-display text-sm font-black uppercase tracking-wider text-asphalt">
          Recent Attempts
        </h3>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
          {history.slice(0, 6).map((h) => (
            <div
              key={h.id}
              className="flex items-center justify-between rounded-lg border border-paper-line bg-paper-warm px-3 py-2 text-xs font-bold"
            >
              <span className="text-muted">{h.date}</span>
              <span className={h.passed ? 'text-go-dark' : 'text-lplate-dark'}>
                {h.score}/{h.total} {h.passed ? 'PASS' : 'RETRY'}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
