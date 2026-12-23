import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Home as HomeIcon,
  Phone,
  Plus,
  UserCheck,
} from 'lucide-react';
import { createEnquiry, getEnquiries, updateEnquiryStage } from '../../api';
import { COURSES, getCourseById, PUNE_AREAS } from '../../utils/constants';
import { formatINR } from '../../utils/format';
import {
  ErrorSignState,
  LoadingRoad,
  ModalSheet,
  RoadSignAlert,
} from '../../components/ui';

const STAGES = [
  { key: 'new', label: 'New', next: 'trial', accent: 'bg-signal text-asphalt' },
  { key: 'trial', label: 'Trial Drive', next: 'followup', accent: 'bg-asphalt text-signal' },
  { key: 'followup', label: 'Follow-up', next: 'enrolled', accent: 'bg-lplate text-white' },
  { key: 'enrolled', label: 'Enrolled', next: null, accent: 'bg-go text-white' },
];

export function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileStage, setMobileStage] = useState('new');
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('Kothrud');
  const [courseId, setCourseId] = useState('car-licence');
  const [source, setSource] = useState('WhatsApp');
  const [womanInstructor, setWomanInstructor] = useState(false);
  const [homePickup, setHomePickup] = useState(true);
  const [note, setNote] = useState('');
  const [formErr, setFormErr] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getEnquiries();
      setEnquiries(data);
    } catch (err) {
      setError(err.message || 'Could not load enquiries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleMove = async (enq, nextStage) => {
    await updateEnquiryStage(enq.id, nextStage);
    setEnquiries((prev) => prev.map((e) => (e.id === enq.id ? { ...e, stage: nextStage } : e)));
    setToast(`${enq.name} moved to ${STAGES.find((s) => s.key === nextStage)?.label}.`);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setFormErr('Name and phone number are required.');
      return;
    }
    setFormErr('');
    const created = await createEnquiry({
      name: name.trim(),
      phone: phone.trim(),
      area,
      courseId,
      source,
      womanInstructor,
      homePickup,
      note: note.trim(),
    });
    setEnquiries((prev) => [created, ...prev]);
    setName('');
    setPhone('');
    setNote('');
    setModalOpen(false);
    setToast(`Added enquiry for ${created.name}.`);
  };

  const renderCard = (enq) => {
    const course = getCourseById(enq.courseId);
    const stageMeta = STAGES.find((s) => s.key === enq.stage);
    return (
      <div
        key={enq.id}
        className="rounded-xl border-2 border-asphalt bg-white p-3 shadow-[0_2px_0_#1F2328]"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-black text-asphalt">{enq.name}</p>
            <p className="text-xs font-bold text-muted">
              {enq.area} • {enq.source}
            </p>
          </div>
          <span className="shrink-0 rounded bg-paper-warm px-1.5 py-0.5 text-[10px] font-bold text-asphalt">
            {formatINR(course.price)}
          </span>
        </div>

        <p className="mt-1.5 text-xs font-bold text-asphalt">{course.name}</p>
        {enq.note && <p className="mt-1 text-xs leading-snug text-muted">{enq.note}</p>}

        <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-bold">
          {enq.homePickup && (
            <span className="inline-flex items-center gap-1 rounded bg-paper-warm px-1.5 py-0.5">
              <HomeIcon className="h-3 w-3 text-lplate" /> Pick-up
            </span>
          )}
          {enq.womanInstructor && (
            <span className="inline-flex items-center gap-1 rounded bg-go-tint px-1.5 py-0.5 text-go-dark">
              <UserCheck className="h-3 w-3" /> Woman Inst.
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-paper-line pt-2.5">
          <a
            href={`tel:${enq.phone}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-asphalt hover:underline"
          >
            <Phone className="h-3.5 w-3.5" /> Call
          </a>
          {enq.stage === 'followup' ? (
            <Link
              to={`/office/enroll?name=${encodeURIComponent(enq.name)}&phone=${encodeURIComponent(enq.phone)}&course=${enq.courseId}&area=${encodeURIComponent(enq.area)}`}
              className="inline-flex items-center gap-1 rounded-lg border border-asphalt bg-signal px-2.5 py-1 font-display text-[11px] font-black text-asphalt"
            >
              Enroll <ArrowRight className="h-3 w-3" />
            </Link>
          ) : stageMeta?.next ? (
            <button
              type="button"
              onClick={() => handleMove(enq, stageMeta.next)}
              className="inline-flex items-center gap-1 rounded-lg border border-asphalt bg-paper-warm px-2.5 py-1 font-display text-[11px] font-black text-asphalt hover:bg-signal"
            >
              Move to {STAGES.find((s) => s.key === stageMeta.next)?.label}
              <ArrowRight className="h-3 w-3" />
            </button>
          ) : (
            <span className="text-[11px] font-bold text-go-dark">Admitted</span>
          )}
        </div>
      </div>
    );
  };

  if (loading) return <LoadingRoad label="Loading enquiries pipeline..." />;
  if (error) return <ErrorSignState message={error} onRetry={load} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
            Office Pipeline
          </span>
          <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
            Enquiries Pipeline
          </h1>
          <p className="text-sm text-muted">
            {enquiries.filter((e) => e.stage !== 'enrolled').length} open leads • Walk-in, WhatsApp
            & Google leads.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border-2 border-asphalt bg-signal px-4 py-2.5 font-display text-sm font-black text-asphalt shadow-[0_2px_0_#1F2328]"
        >
          <Plus className="h-4 w-4" strokeWidth={3} />
          New Enquiry
        </button>
      </div>

      {toast && (
        <RoadSignAlert variant="success" title="Updated" onDismiss={() => setToast('')}>
          {toast}
        </RoadSignAlert>
      )}

      {/* Mobile Stage Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
        {STAGES.map((st) => {
          const count = enquiries.filter((e) => e.stage === st.key).length;
          return (
            <button
              key={st.key}
              type="button"
              onClick={() => setMobileStage(st.key)}
              className={`shrink-0 rounded-xl border-2 border-asphalt px-3 py-2 font-display text-xs font-black ${
                mobileStage === st.key ? st.accent : 'bg-white text-asphalt'
              }`}
            >
              {st.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Mobile Single Stage List */}
      <div className="space-y-3 lg:hidden">
        {enquiries.filter((e) => e.stage === mobileStage).map(renderCard)}
        {enquiries.filter((e) => e.stage === mobileStage).length === 0 && (
          <p className="rounded-xl border-2 border-dashed border-paper-line p-6 text-center text-sm text-muted">
            No enquiries in this stage yet.
          </p>
        )}
      </div>

      {/* Desktop 4-Column Pipeline */}
      <div className="hidden gap-4 lg:grid lg:grid-cols-4">
        {STAGES.map((st) => {
          const items = enquiries.filter((e) => e.stage === st.key);
          return (
            <div key={st.key} className="rounded-2xl border-2 border-paper-line bg-paper-warm p-3">
              <div className="mb-3 flex items-center justify-between">
                <span className={`rounded-md px-2 py-1 font-display text-xs font-black ${st.accent}`}>
                  {st.label}
                </span>
                <span className="font-display text-xs font-black text-muted">{items.length}</span>
              </div>
              <div className="space-y-3">{items.map(renderCard)}</div>
            </div>
          );
        })}
      </div>

      {/* Add Enquiry Modal */}
      <ModalSheet
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Enquiry"
        subtitle="Walk-in, phone, or WhatsApp lead"
      >
        <form onSubmit={handleCreate} className="space-y-3">
          {formErr && (
            <RoadSignAlert variant="danger" title="Missing details">
              {formErr}
            </RoadSignAlert>
          )}
          <div>
            <label className="block font-display text-xs font-extrabold uppercase text-asphalt">
              Full Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rohan Deshmukh"
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-display text-xs font-extrabold uppercase text-asphalt">
                Phone
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98230 XXXXX"
                className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-extrabold uppercase text-asphalt">
                Area (Pune)
              </label>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2 text-sm font-bold"
              >
                {PUNE_AREAS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-display text-xs font-extrabold uppercase text-asphalt">
                Course
              </label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2 text-sm font-bold"
              >
                {COURSES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({formatINR(c.price)})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-display text-xs font-extrabold uppercase text-asphalt">
                Source
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2 text-sm font-bold"
              >
                {['WhatsApp', 'Walk-in', 'Google Maps', 'Referral', 'Instagram'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <label className="flex items-center gap-2 text-sm font-bold">
              <input
                type="checkbox"
                checked={homePickup}
                onChange={(e) => setHomePickup(e.target.checked)}
                className="h-4 w-4 accent-[#1F2328]"
              />
              Home pick-up
            </label>
            <label className="flex items-center gap-2 text-sm font-bold">
              <input
                type="checkbox"
                checked={womanInstructor}
                onChange={(e) => setWomanInstructor(e.target.checked)}
                className="h-4 w-4 accent-[#1E8E5A]"
              />
              Woman instructor
            </label>
          </div>
          <div>
            <label className="block font-display text-xs font-extrabold uppercase text-asphalt">
              Notes
            </label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Preferred timing or batch note"
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl border-2 border-asphalt bg-signal px-4 py-3 font-display text-sm font-black text-asphalt shadow-[0_2px_0_#1F2328]"
          >
            Save Enquiry
          </button>
        </form>
      </ModalSheet>
    </div>
  );
}
