import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Ambulance,
  ArrowLeft,
  Camera,
  MapPin,
  Phone,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const ANIMAL_TYPES = ['Dog', 'Cat', 'Bird', 'Puppy / Kitten Litter', 'Cow / Goat', 'Wildlife', 'Other'];

const SEVERITY_OPTIONS = [
  {
    id: 'low',
    label: 'Low',
    desc: 'Homeless or stray needing safe shelter',
    active: 'border-slate-600 bg-slate-50 text-slate-900',
  },
  {
    id: 'medium',
    label: 'Medium',
    desc: 'Abandoned, weak, or minor discomfort',
    active: 'border-amber-500 bg-amber-50 text-amber-900',
  },
  {
    id: 'high',
    label: 'High Urgency',
    desc: 'Injured, limping, or trapped safely',
    active: 'border-orange-500 bg-orange-50 text-orange-900',
  },
  {
    id: 'critical',
    label: 'Critical',
    desc: 'Road accident, bleeding, or immediate danger',
    active: 'border-rose-600 bg-rose-50 text-rose-900',
  },
];

export default function ReportRescuePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    animal_type: 'Dog',
    animal_count: '1',
    condition_summary: '',
    severity: 'high',
    location: '',
    city: '',
    landmark: '',
    contact_phone: user?.phone || '',
    description: '',
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a JPG, PNG, WEBP, or GIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Photo size must be 5MB or smaller.');
      return;
    }
    setError('');
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== '') {
          payload.append(k, String(v).trim());
        }
      });
      if (imageFile) {
        payload.append('image', imageFile);
      }

      await api.post('/rescues', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      showToast('Emergency rescue report submitted! Responders have been alerted.', 'success');
      navigate('/rescues', { state: { defaultTab: 'mine' }, replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not submit rescue report. Please check all fields.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in mx-auto max-w-3xl space-y-6 pb-12">
      <div>
        <Link
          to="/rescues"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-primary-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Rescue Center</span>
        </Link>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-sm">
            <Ambulance className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Report an Animal Rescue
            </h1>
            <p className="text-sm text-slate-600">
              Share location, injury severity, and a quick photo so volunteers can dispatch fast.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Severity Selector */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500">
            <AlertTriangle className="h-4 w-4 text-rose-500" />
            <span>1. Urgency / Severity Level</span>
          </h2>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {SEVERITY_OPTIONS.map((opt) => {
              const selected = formData.severity === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, severity: opt.id }))}
                  className={`rounded-xl border-2 p-3.5 text-left transition ${
                    selected
                      ? opt.active
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-extrabold">{opt.label}</p>
                  <p className="mt-1 text-[11px] leading-snug opacity-80">{opt.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Photo Upload */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500">
              <Camera className="h-4 w-4 text-primary-600" />
              <span>2. Scene or Animal Photo (Optional)</span>
            </h2>
            <span className="text-xs text-slate-400">Helps responders prepare equipment</span>
          </div>

          <div className="mt-4">
            {imagePreview ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <img
                  src={imagePreview}
                  alt="Rescue preview"
                  className="max-h-72 w-full object-contain bg-slate-900/5"
                />
                <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2.5">
                  <span className="truncate text-xs font-medium text-slate-600">
                    {imageFile?.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview('');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition hover:border-rose-400 hover:bg-rose-50/20">
                <UploadCloud className="h-7 w-7 text-slate-500" />
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  Upload a photo of the animal or location (max 5MB)
                </p>
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            )}
          </div>
        </div>

        {/* Animal & Location Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            3. Incident &amp; Location Details
          </h2>

          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Incident Headline <span className="text-rose-500">*</span>
              </label>
              <input
                name="title"
                required
                minLength={4}
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Injured street dog near Farmgate Overbridge"
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Animal Type <span className="text-rose-500">*</span>
                </label>
                <select
                  name="animal_type"
                  value={formData.animal_type}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                >
                  {ANIMAL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Animal Count
                </label>
                <input
                  name="animal_count"
                  type="number"
                  min="1"
                  max="50"
                  value={formData.animal_count}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Condition Summary
                </label>
                <input
                  name="condition_summary"
                  value={formData.condition_summary}
                  onChange={handleChange}
                  placeholder="e.g., Leg injury, dehydrated"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Exact Location <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    name="location"
                    required
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Road, block, neighborhood"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Nearby Landmark
                </label>
                <input
                  name="landmark"
                  value={formData.landmark}
                  onChange={handleChange}
                  placeholder="e.g., Opposite City Hospital gate"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">City</label>
                <input
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g., Dhaka"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Your Contact Phone <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    name="contact_phone"
                    type="tel"
                    required
                    value={formData.contact_phone}
                    onChange={handleChange}
                    placeholder="+880 1XXX-XXXXXX"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Situation Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                name="description"
                required
                minLength={12}
                rows={4}
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe visible injuries, whether the animal is approachable or scared, traffic hazards, and whether you can wait nearby..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link
            to="/rescues"
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
          >
            <Ambulance className="h-4 w-4" />
            <span>{submitting ? 'Submitting Alert...' : 'Submit Emergency Rescue Report'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
