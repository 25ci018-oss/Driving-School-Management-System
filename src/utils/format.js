// Currency, date, and time helpers locked to Pune, India (INR + Asia/Kolkata)

export const TIMEZONE = 'Asia/Kolkata';

export function formatINR(amount, { showDecimals = false } = {}) {
  const num = Number(amount ?? 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(num);
}

/**
 * Returns today's date string in YYYY-MM-DD in Asia/Kolkata timezone.
 */
export function getTodayIST() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/**
 * Returns current time in minutes since midnight in Asia/Kolkata.
 */
export function getNowMinutesIST() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 12);
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return (h === 24 ? 0 : h) * 60 + m;
}

/**
 * Formats "HH:mm" (24h) into readable "7:30 AM" / "2:15 PM".
 */
export function formatTime12h(hhmm) {
  if (!hhmm) return '';
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function addDaysISO(dateStr, deltaDays) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export function formatDateReadable(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 6, 30));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: TIMEZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(dt);
}

export function formatDateFull(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 6, 30));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}

/**
 * Returns minutes until a lesson starts (in IST).
 * Negative means lesson already started or is in the past.
 */
export function getMinutesUntilLesson(dateStr, startTime) {
  const today = getTodayIST();
  const nowMin = getNowMinutesIST();
  const [ty, tm, td] = today.split('-').map(Number);
  const [ly, lm, ld] = dateStr.split('-').map(Number);
  const dayDiff = Math.round(
    (Date.UTC(ly, lm - 1, ld) - Date.UTC(ty, tm - 1, td)) / (1000 * 60 * 60 * 24)
  );
  return dayDiff * 1440 + timeToMinutes(startTime) - nowMin;
}

/**
 * Business rule: cancelling or moving a lesson less than 3 hours (180 min)
 * before start still consumes the lesson credit.
 */
export function isWithinPenaltyWindow(dateStr, startTime) {
  const diff = getMinutesUntilLesson(dateStr, startTime);
  return diff >= 0 && diff < 180;
}

export function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

export function formatCountdown(minutes) {
  if (minutes <= 0) return 'now / past';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}
