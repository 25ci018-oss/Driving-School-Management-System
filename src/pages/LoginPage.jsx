import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Car,
  Clock,
  IndianRupee,
  MapPin,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { DEMO_USERS, IS_MOCK_MODE } from '../api';
import { ROLE_HOME_PATH, useAuth } from '../context/AuthContext';
import { COURSES, EXTRA_LESSON_FEE } from '../utils/constants';
import { formatINR } from '../utils/format';
import {
  LearnerCarSvg,
  LearnerScooterSvg,
  LPlateMark,
  RoadSignAlert,
} from '../components/ui';

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loadingId, setLoadingId] = useState(null);
  const [error, setError] = useState('');

  const handleDemoLogin = async (demoUser) => {
    setError('');
    setLoadingId(demoUser.id);
    try {
      const signed = await signIn({ demoUserId: demoUser.id });
      navigate(ROLE_HOME_PATH[signed.role] || '/learner', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not sign in.');
    } finally {
      setLoadingId(null);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }
    setLoadingId('form');
    try {
      const signed = await signIn({ email, password });
      navigate(ROLE_HOME_PATH[signed.role] || '/learner', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-paper text-asphalt">
      {/* Top Road Header Strip */}
      <div className="bg-asphalt text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <LPlateMark size={36} />
            <div>
              <h1 className="font-display text-xl font-black leading-none tracking-tight">
                First<span className="text-signal">Gear</span>
              </h1>
              <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-white/75">
                Driving School • Pune
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-white/90">
            <span className="hidden items-center gap-1 rounded-full bg-asphalt-light px-2.5 py-1 sm:inline-flex">
              <MapPin className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
              Kothrud • Baner • MH-12/14
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-signal px-2.5 py-1 font-display font-black text-asphalt">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              6 AM – 8 PM
            </span>
          </div>
        </div>
        <div className="road-dash-x h-1 w-full bg-asphalt-soft" aria-hidden="true" />
      </div>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:items-start lg:py-10">
        {/* Left Hero — Road to Licence Identity */}
        <section className="lg:col-span-6">
          <div className="road-card overflow-hidden bg-asphalt text-white">
            <div className="p-5 sm:p-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-signal px-3 py-1 font-display text-xs font-black uppercase tracking-wider text-asphalt">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                The Road to Licence
              </span>
              <h2 className="mt-4 font-display text-3xl font-black leading-[1.08] tracking-tight sm:text-4xl">
                Learn calmly.
                <br />
                Drive Pune like a pro.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
                Track every milestone from your first trial to your smart card licence. Book
                6 AM – 8 PM slots with home pick-up and woman instructor options.
              </p>

              {/* Animated Road Strip */}
              <div className="relative mt-6 overflow-hidden rounded-xl border-2 border-white/15 bg-[#282E35] px-4 py-4">
                <div className="flex items-end justify-between gap-2">
                  <LearnerScooterSvg className="h-12 w-20" />
                  <div className="hidden flex-1 text-center font-display text-[10px] font-bold uppercase tracking-widest text-signal sm:block">
                    Enquiry → Trial → Lessons → RTO → Licence
                  </div>
                  <LearnerCarSvg className="h-12 w-24 animate-vehicle-idle" />
                </div>
                <div className="mt-1 h-2.5 w-full rounded-full bg-asphalt">
                  <div className="road-dash-x h-full w-full opacity-90" />
                </div>
              </div>
            </div>

            {/* Course Strip */}
            <div className="grid grid-cols-2 gap-px border-t-2 border-signal bg-white/15 sm:grid-cols-4">
              {COURSES.map((course) => (
                <div key={course.id} className="bg-asphalt-light p-3">
                  <p className="font-display text-xs font-extrabold text-signal">{course.name}</p>
                  <p className="mt-0.5 font-display text-base font-black text-white">
                    {formatINR(course.price)}
                  </p>
                  <p className="text-[11px] text-white/75">
                    {course.id === 'refresher'
                      ? 'Per hour'
                      : `${course.lessons} × ${course.durationMin} min`}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 bg-asphalt px-5 py-2.5 text-xs text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <IndianRupee className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                Extra lesson: <strong className="text-white">{formatINR(EXTRA_LESSON_FEE)}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                Woman instructors available
              </span>
            </div>
          </div>
        </section>

        {/* Right — Quick Role Picker + Standard Login Form */}
        <section className="space-y-5 lg:col-span-6">
          {error && (
            <RoadSignAlert variant="danger" title="Sign-in issue" onDismiss={() => setError('')}>
              {error}
            </RoadSignAlert>
          )}

          {/* Quick Demo Role Switcher */}
          {IS_MOCK_MODE && (
            <div className="road-card p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-black text-asphalt">
                    Quick Demo Entry
                  </h2>
                  <p className="text-sm text-muted">
                    Tap any role to jump straight in with Pune sample data.
                  </p>
                </div>
                <span className="rounded-md bg-signal-tint px-2 py-1 font-display text-[10px] font-black uppercase tracking-wider text-asphalt ring-1 ring-asphalt/20">
                  Mock Mode
                </span>
              </div>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {DEMO_USERS.map((u) => {
                  const isPrimary = u.id === 'usr-learner-1' || u.id === 'usr-office-1';
                  return (
                    <button
                      key={u.id}
                      type="button"
                      disabled={loadingId !== null}
                      onClick={() => handleDemoLogin(u)}
                      className={`group flex items-center justify-between gap-2 rounded-xl border-2 border-asphalt p-3 text-left transition-transform active:translate-y-0.5 disabled:opacity-60 ${
                        isPrimary
                          ? 'bg-signal hover:bg-signal/90 shadow-[0_2px_0_#1F2328]'
                          : 'bg-white hover:bg-paper-warm'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display text-sm font-black text-asphalt">
                            {u.label}
                          </span>
                        </div>
                        <p className="truncate text-xs text-asphalt/80">{u.name}</p>
                        <p className="mt-0.5 text-[11px] font-bold text-asphalt/70">
                          {u.description}
                        </p>
                      </div>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-asphalt bg-white text-asphalt group-hover:bg-asphalt group-hover:text-signal">
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1 rounded-md bg-paper-warm px-2 py-1 font-bold text-asphalt">
                  <Car className="h-3.5 w-3.5 text-lplate" aria-hidden="true" />
                  Learner Home is ready
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-paper-warm px-2 py-1 font-bold text-asphalt">
                  <Calendar className="h-3.5 w-3.5 text-go" aria-hidden="true" />
                  Road-Lane Scheduler is ready
                </span>
              </div>
            </div>
          )}

          {/* Standard JWT Login Form */}
          <form onSubmit={handleFormSubmit} className="road-card-soft bg-white p-4 sm:p-5" noValidate>
            <h3 className="font-display text-base font-extrabold text-asphalt">
              Sign in with Email
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              {IS_MOCK_MODE
                ? 'Or enter a demo email (e.g. aarav.kulkarni@example.in) with any 4+ character password.'
                : 'Uses JWT authentication via your Spring Boot REST API.'}
            </p>

            <div className="mt-3.5 space-y-3">
              <div>
                <label
                  htmlFor="login-email"
                  className="block font-display text-xs font-extrabold uppercase tracking-wide text-asphalt"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@firstgearpune.in"
                  className="mt-1 w-full rounded-lg border-2 border-asphalt bg-paper px-3 py-2.5 text-sm text-asphalt placeholder:text-muted/70 focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block font-display text-xs font-extrabold uppercase tracking-wide text-asphalt"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="mt-1 w-full rounded-lg border-2 border-asphalt bg-paper px-3 py-2.5 text-sm text-asphalt placeholder:text-muted/70 focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={loadingId !== null}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-asphalt bg-asphalt px-4 py-3 font-display text-sm font-black text-signal shadow-[0_2px_0_#FFC400] hover:bg-asphalt-light disabled:opacity-60"
              >
                {loadingId === 'form' ? 'Signing in...' : 'Sign in to FirstGear'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
