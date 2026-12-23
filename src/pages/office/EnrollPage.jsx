import { useRef, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, Eraser, FileCheck2, Upload } from 'lucide-react';
import { enrollLearner } from '../../api';
import { COURSES, getCourseById, PUNE_AREAS } from '../../utils/constants';
import { formatINR } from '../../utils/format';
import { RoadSignAlert } from '../../components/ui';

export function EnrollPage() {
  const [params] = useSearchParams();
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);

  const [name, setName] = useState(params.get('name') || '');
  const [phone, setPhone] = useState(params.get('phone') || '');
  const [area, setArea] = useState(params.get('area') || 'Kothrud');
  const [rtoBranch, setRtoBranch] = useState('MH-12 Pune (Sangam Bridge)');
  const [courseId, setCourseId] = useState(params.get('course') || 'car-licence');
  const [homePickupDefault, setHomePickupDefault] = useState(true);
  const [womanInstructorOnly, setWomanInstructorOnly] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI (GPay)');

  const selectedCourse = getCourseById(courseId);
  const [amountPaid, setAmountPaid] = useState(String(selectedCourse.price));
  const [docs, setDocs] = useState({
    aadhaar: null,
    photo: null,
    form1a: null,
  });
  const [hasSigned, setHasSigned] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [enrolledResult, setEnrolledResult] = useState(null);

  const handleCourseSelect = (id) => {
    setCourseId(id);
    const c = getCourseById(id);
    setAmountPaid(String(c.price));
  };

  const handleFileChange = (docKey, file) => {
    if (!file) return;
    setDocs((prev) => ({ ...prev, [docKey]: file.name }));
  };

  // --- Touch & Mouse E-Signature Pad ---
  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e) => {
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const pt = getPoint(e);
    ctx.strokeStyle = '#1F2328';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    drawingRef.current = true;
    setHasSigned(true);
  };

  const draw = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const endDraw = () => {
    drawingRef.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSigned(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !phone.trim()) {
      setError('Please enter learner full name and phone number.');
      return;
    }
    if (!hasSigned) {
      setError('Please ask the learner to sign inside the e-signature box.');
      return;
    }
    setSubmitting(true);
    try {
      const signatureDataUrl = canvasRef.current.toDataURL('image/png');
      const result = await enrollLearner({
        name: name.trim(),
        phone: phone.trim(),
        area,
        rtoBranch,
        courseId,
        courseName: selectedCourse.name,
        lessonsTotal: selectedCourse.lessons,
        feesTotal: selectedCourse.price,
        feesPaid: Number(amountPaid || 0),
        paymentMethod,
        homePickupDefault,
        womanInstructorOnly,
        documents: Object.entries(docs)
          .filter(([, v]) => Boolean(v))
          .map(([k, v]) => ({ type: k, fileName: v })),
        signatureDataUrl,
      });
      setEnrolledResult(result);
    } catch (err) {
      setError(err.message || 'Enrollment failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (enrolledResult) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <RoadSignAlert variant="success" title="Learner Enrolled & Invoice Issued">
          <strong>{enrolledResult.name}</strong> is now admitted for{' '}
          <strong>{selectedCourse.name}</strong>. Paid: {formatINR(enrolledResult.feesPaid)} •
          Balance: {formatINR(enrolledResult.feesDue)}.
        </RoadSignAlert>
        <div className="road-card flex flex-wrap gap-2 bg-white p-5">
          <Link
            to="/office/schedule"
            className="rounded-xl border-2 border-asphalt bg-signal px-4 py-2.5 font-display text-sm font-black text-asphalt"
          >
            Book First Lesson
          </Link>
          <Link
            to="/office/learners"
            className="rounded-xl border-2 border-asphalt bg-white px-4 py-2.5 font-display text-sm font-extrabold text-asphalt"
          >
            View Learner Directory
          </Link>
          <button
            type="button"
            onClick={() => {
              setEnrolledResult(null);
              setName('');
              setPhone('');
              setHasSigned(false);
              setDocs({ aadhaar: null, photo: null, form1a: null });
            }}
            className="rounded-xl border-2 border-paper-line bg-paper px-4 py-2.5 font-display text-sm font-bold text-asphalt"
          >
            Enroll Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
          Digital Admission
        </span>
        <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
          Enroll Learner
        </h1>
        <p className="text-sm text-muted">
          Upload documents, capture e-signature, and auto-issue the GST invoice.
        </p>
      </div>

      {error && (
        <RoadSignAlert variant="danger" title="Check enrollment form" onDismiss={() => setError('')}>
          {error}
        </RoadSignAlert>
      )}

      <form onSubmit={handleSubmit} className="road-card space-y-5 bg-white p-4 sm:p-6">
        {/* Learner Basic Details */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block font-display text-xs font-extrabold uppercase text-asphalt">
              Full Name *
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="As on Aadhaar card"
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-paper px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block font-display text-xs font-extrabold uppercase text-asphalt">
              Mobile Number *
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98XXX XXXXX"
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-paper px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block font-display text-xs font-extrabold uppercase text-asphalt">
              Pick-up Area (Pune)
            </label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-paper px-3 py-2.5 text-sm font-bold"
            >
              {PUNE_AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-display text-xs font-extrabold uppercase text-asphalt">
              RTO Office
            </label>
            <select
              value={rtoBranch}
              onChange={(e) => setRtoBranch(e.target.value)}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-paper px-3 py-2.5 text-sm font-bold"
            >
              <option>MH-12 Pune (Sangam Bridge)</option>
              <option>MH-14 Pimpri-Chinchwad</option>
            </select>
          </div>
        </div>

        {/* Course Selector */}
        <div>
          <p className="font-display text-xs font-extrabold uppercase text-asphalt">Choose Course</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {COURSES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleCourseSelect(c.id)}
                className={`rounded-xl border-2 p-3 text-left ${
                  courseId === c.id
                    ? 'border-asphalt bg-signal shadow-[0_2px_0_#1F2328]'
                    : 'border-paper-line bg-paper hover:border-asphalt'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-black">{c.name}</span>
                  <span className="font-display text-sm font-black">{formatINR(c.price)}</span>
                </div>
                <p className="text-xs text-asphalt/80">
                  {c.id === 'refresher' ? 'Per hour' : `${c.lessons} × ${c.durationMin} min`}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Options & Initial Fee */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block font-display text-xs font-extrabold uppercase text-asphalt">
              Amount Collected Now (INR)
            </label>
            <input
              type="number"
              min={0}
              max={selectedCourse.price}
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-paper px-3 py-2.5 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block font-display text-xs font-extrabold uppercase text-asphalt">
              Payment Mode
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-paper px-3 py-2.5 text-sm font-bold"
            >
              <option>UPI (GPay)</option>
              <option>UPI (PhonePe)</option>
              <option>Cash</option>
              <option>Card</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm font-bold">
            <input
              type="checkbox"
              checked={homePickupDefault}
              onChange={(e) => setHomePickupDefault(e.target.checked)}
              className="h-4 w-4 accent-[#1F2328]"
            />
            Default home pick-up
          </label>
          <label className="flex items-center gap-2 text-sm font-bold">
            <input
              type="checkbox"
              checked={womanInstructorOnly}
              onChange={(e) => setWomanInstructorOnly(e.target.checked)}
              className="h-4 w-4 accent-[#1E8E5A]"
            />
            Woman instructor only
          </label>
        </div>

        {/* Document Upload */}
        <div>
          <p className="font-display text-xs font-extrabold uppercase text-asphalt">
            Upload Documents (JPG / PDF)
          </p>
          <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
            {[
              { key: 'aadhaar', label: 'Aadhaar Card' },
              { key: 'photo', label: 'Passport Photo' },
              { key: 'form1a', label: 'Medical Form 1A' },
            ].map((doc) => (
              <label
                key={doc.key}
                className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed p-3 text-center text-xs font-bold ${
                  docs[doc.key]
                    ? 'border-go bg-go-tint text-go-dark'
                    : 'border-asphalt/30 bg-paper hover:border-asphalt'
                }`}
              >
                {docs[doc.key] ? (
                  <FileCheck2 className="h-5 w-5 text-go" />
                ) : (
                  <Upload className="h-5 w-5 text-muted" />
                )}
                <span>{doc.label}</span>
                {docs[doc.key] && (
                  <span className="max-w-full truncate text-[10px]">{docs[doc.key]}</span>
                )}
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="sr-only"
                  onChange={(e) => handleFileChange(doc.key, e.target.files?.[0])}
                />
              </label>
            ))}
          </div>
        </div>

        {/* Interactive Touch / Mouse E-Signature Pad */}
        <div>
          <div className="flex items-center justify-between">
            <label className="font-display text-xs font-extrabold uppercase text-asphalt">
              Learner E-Signature * (Use finger or mouse)
            </label>
            <button
              type="button"
              onClick={clearSignature}
              className="inline-flex items-center gap-1 text-xs font-bold text-lplate hover:underline"
            >
              <Eraser className="h-3.5 w-3.5" /> Clear
            </button>
          </div>
          <canvas
            ref={canvasRef}
            width={600}
            height={160}
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={endDraw}
            className="mt-1.5 h-36 w-full touch-none rounded-xl border-2 border-asphalt bg-paper"
            aria-label="Signature canvas"
          />
          {hasSigned && (
            <p className="mt-1 flex items-center gap-1 text-xs font-bold text-go-dark">
              <CheckCircle2 className="h-3.5 w-3.5" /> Signature captured
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl border-2 border-asphalt bg-signal px-5 py-3.5 font-display text-sm font-black text-asphalt shadow-[0_3px_0_#1F2328] hover:bg-signal/90 disabled:opacity-60"
        >
          {submitting
            ? 'Enrolling...'
            : `Complete Enrollment & Collect ${formatINR(amountPaid || 0)}`}
        </button>
      </form>
    </div>
  );
}
