import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Home,
  MapPin,
  PawPrint,
  Phone,
  Settings2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Syringe,
  XCircle,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { AGE_GROUP_LABELS, formatFee, STATUS_META } from './AdoptionAnimalCard';
import DetailPageSkeleton from '../../components/common/DetailPageSkeleton';

export default function AdoptionDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [animal, setAnimal] = useState(null);
  const [myRequest, setMyRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    applicant_phone: user?.phone || '',
    applicant_address: user?.address || '',
    living_situation: 'apartment',
    has_other_pets: false,
    experience_notes: '',
    reason: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        applicant_phone: prev.applicant_phone || user.phone || '',
        applicant_address: prev.applicant_address || user.address || '',
      }));
    }
  }, [user]);

  const loadAnimal = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/adoptions/animals/${id}`);
      const loaded = response.data?.data?.animal || null;
      setAnimal(loaded);

      if (loaded && isAuthenticated) {
        try {
          const reqRes = await api.get(`/adoptions/animals/${id}/my-request`);
          setMyRequest(reqRes.data?.data?.request || null);
        } catch {
          setMyRequest(null);
        }
      } else {
        setMyRequest(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Animal profile not found.');
    } finally {
      setLoading(false);
    }
  }, [id, isAuthenticated]);

  useEffect(() => {
    loadAnimal();
  }, [loadAnimal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (formData.reason.trim().length < 15) {
      setFormError('Please tell us why you want to adopt this animal (at least 15 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/adoptions/requests', {
        animal_id: animal.id,
        applicant_phone: formData.applicant_phone.trim(),
        applicant_address: formData.applicant_address.trim(),
        living_situation: formData.living_situation,
        has_other_pets: formData.has_other_pets,
        experience_notes: formData.experience_notes.trim(),
        reason: formData.reason.trim(),
      });
      const created = response.data?.data?.request;
      setMyRequest(created);
      showToast('Adoption application submitted successfully!', 'success');
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Could not submit adoption request. Please try again.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <DetailPageSkeleton />;
  }

  if (!animal) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Animal Not Found</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          {error || 'This adoption listing may have been removed.'}
        </p>
        <Link
          to="/adoptions"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Adoption Gallery</span>
        </Link>
      </div>
    );
  }

  const statusInfo = STATUS_META[animal.status] || STATUS_META.available;
  const isOwnerOrAdmin = Boolean(
    user && (user.id === animal.posted_by || user.role === 'admin')
  );
  const hasActiveRequest =
    myRequest && ['pending', 'approved'].includes(myRequest.status);

  return (
    <div className="animate-fade-in space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/adoptions"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-primary-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Adoption Gallery</span>
        </Link>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ring-1 ${statusInfo.soft}`}
          >
            {statusInfo.label}
          </span>
          <span className="rounded-full bg-slate-100 px-3.5 py-1 text-xs font-bold text-slate-700">
            {formatFee(animal.adoption_fee)}
          </span>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Animal Profile */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            {animal.image_url ? (
              <img
                src={animal.image_url}
                alt={animal.name}
                className="max-h-[460px] w-full bg-slate-100 object-cover"
              />
            ) : (
              <div className="flex h-72 w-full flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100 text-slate-400">
                <PawPrint className="h-14 w-14 opacity-50" />
                <p className="mt-2 text-sm font-medium">No photo uploaded yet</p>
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                    {animal.name}
                  </h1>
                  <p className="mt-1 text-sm font-semibold text-primary-700">
                    {animal.species}
                    {animal.breed ? ` • ${animal.breed}` : ''}
                  </p>
                </div>

                {animal.shelter_name && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700">
                    <Building2 className="h-4 w-4 text-primary-600" />
                    <span>{animal.shelter_name}</span>
                  </div>
                )}
              </div>

              {/* Health Badges */}
              <div className="mt-5 flex flex-wrap gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                    animal.vaccinated
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Syringe className="h-3.5 w-3.5" />
                  <span>{animal.vaccinated ? 'Vaccinated' : 'Vaccination Pending'}</span>
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                    animal.neutered
                      ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{animal.neutered ? 'Spayed / Neutered' : 'Not Neutered'}</span>
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-xl bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-800 ring-1 ring-primary-200">
                  <Stethoscope className="h-3.5 w-3.5" />
                  <span>Health: {animal.health_status || 'Healthy'}</span>
                </span>
              </div>

              {/* Facts Grid */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  {
                    label: 'Age',
                    value:
                      animal.age_label ||
                      AGE_GROUP_LABELS[animal.age_group] ||
                      animal.age_group,
                  },
                  {
                    label: 'Gender',
                    value:
                      animal.gender
                        ? animal.gender.charAt(0).toUpperCase() + animal.gender.slice(1)
                        : 'Unknown',
                  },
                  {
                    label: 'Size',
                    value: animal.size
                      ? animal.size.charAt(0).toUpperCase() + animal.size.slice(1)
                      : 'Medium',
                  },
                  { label: 'Coat / Color', value: animal.color || 'Not specified' },
                  { label: 'Adoption Fee', value: formatFee(animal.adoption_fee) },
                  {
                    label: 'Location',
                    value: `${animal.location}${animal.city ? `, ${animal.city}` : ''}`,
                  },
                ].map((fact) => (
                  <div
                    key={fact.label}
                    className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5"
                  >
                    <p className="text-xs font-medium text-slate-500">{fact.label}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{fact.value}</p>
                  </div>
                ))}
              </div>

              {animal.temperament && (
                <div className="mt-6 rounded-2xl border border-primary-100 bg-primary-50/50 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-700">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Personality &amp; Temperament</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">{animal.temperament}</p>
                </div>
              )}

              <div className="mt-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  About {animal.name}
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                  {animal.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Request Adoption Form / Status */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-sm">
                <HeartHandshake className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Adopt {animal.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Submit an application for review by the shelter team
                </p>
              </div>
            </div>

            <div className="mt-5">
              {animal.status === 'adopted' ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                  <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
                  <h3 className="mt-2 text-base font-bold text-emerald-900">
                    {animal.name} Has Been Adopted!
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                    This animal has found a loving home. Explore our gallery to meet other rescued
                    animals waiting for families.
                  </p>
                  <Link
                    to="/adoptions"
                    className="mt-4 inline-flex rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                  >
                    Browse Available Pets
                  </Link>
                </div>
              ) : animal.status !== 'available' ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center">
                  <Clock className="mx-auto h-8 w-8 text-amber-600" />
                  <h3 className="mt-2 text-base font-bold text-amber-900">Adoption Pending</h3>
                  <p className="mt-1 text-xs text-amber-800">
                    An adoption is currently being finalized for {animal.name}.
                  </p>
                </div>
              ) : isOwnerOrAdmin && user.id === animal.posted_by ? (
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
                  <p className="text-sm font-bold text-slate-800">You manage this listing</p>
                  <p className="text-xs text-slate-500">
                    Review incoming adoption applications or edit {animal.name}&apos;s profile from
                    your management dashboard.
                  </p>
                  <Link
                    to="/adoptions/manage"
                    className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-primary-700"
                  >
                    <Settings2 className="h-4 w-4" />
                    <span>Open Management Dashboard</span>
                  </Link>
                </div>
              ) : !isAuthenticated ? (
                <div className="space-y-4 rounded-2xl border border-primary-100 bg-primary-50/50 p-5 text-center">
                  <p className="text-sm font-semibold text-slate-800">
                    Sign in to submit an adoption request for {animal.name}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/login"
                      state={{ from: location }}
                      className="rounded-xl bg-primary-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      className="rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      Register
                    </Link>
                  </div>
                </div>
              ) : hasActiveRequest ? (
                <div
                  className={`space-y-3 rounded-2xl border p-5 ${
                    myRequest.status === 'approved'
                      ? 'border-emerald-200 bg-emerald-50'
                      : 'border-amber-200 bg-amber-50/70'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    {myRequest.status === 'approved' ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Clock className="h-5 w-5 text-amber-600" />
                    )}
                    <span>
                      Application Status:{' '}
                      <span className="capitalize">{myRequest.status}</span>
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700">
                    {myRequest.status === 'approved'
                      ? 'Congratulations! Your adoption application has been approved.'
                      : 'Your application has been received and is awaiting review by the shelter team.'}
                  </p>
                  {myRequest.reviewer_notes && (
                    <p className="rounded-xl bg-white/80 p-3 text-xs text-slate-700">
                      <strong>Reviewer Note:</strong> {myRequest.reviewer_notes}
                    </p>
                  )}
                  <Link
                    to="/adoptions/my-requests"
                    className="inline-flex rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                  >
                    View My Adoption Requests
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {myRequest && ['rejected', 'cancelled'].includes(myRequest.status) && (
                    <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <span>
                        Your previous request was <strong>{myRequest.status}</strong>. You may
                        submit a new updated application below.
                      </span>
                    </div>
                  )}

                  {formError && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="applicant_phone"
                      className="mb-1 block text-xs font-bold text-slate-700"
                    >
                      Contact Phone <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="applicant_phone"
                        type="tel"
                        required
                        value={formData.applicant_phone}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, applicant_phone: e.target.value }))
                        }
                        placeholder="+880 1XXX-XXXXXX"
                        className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="applicant_address"
                      className="mb-1 block text-xs font-bold text-slate-700"
                    >
                      Home Address <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="applicant_address"
                        type="text"
                        required
                        value={formData.applicant_address}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, applicant_address: e.target.value }))
                        }
                        placeholder="Area, road, city"
                        className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="living_situation"
                        className="mb-1 block text-xs font-bold text-slate-700"
                      >
                        Living Situation
                      </label>
                      <div className="relative">
                        <Home className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <select
                          id="living_situation"
                          value={formData.living_situation}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              living_situation: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                        >
                          <option value="apartment">Apartment</option>
                          <option value="house_with_yard">House with Yard</option>
                          <option value="house_no_yard">House (No Yard)</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-end pb-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={formData.has_other_pets}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              has_other_pets: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span>I currently have other pets</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="experience_notes"
                      className="mb-1 block text-xs font-bold text-slate-700"
                    >
                      Pet Care Experience <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <input
                      id="experience_notes"
                      type="text"
                      value={formData.experience_notes}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, experience_notes: e.target.value }))
                      }
                      placeholder="e.g., Raised two rescue cats for 4 years"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                    />
                  </div>

                  <div>
                    <label htmlFor="reason" className="mb-1 block text-xs font-bold text-slate-700">
                      Why do you want to adopt {animal.name}? <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="reason"
                      rows={4}
                      required
                      minLength={15}
                      value={formData.reason}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, reason: e.target.value }))
                      }
                      placeholder="Share your home environment, daily schedule, and how you plan to care for this pet..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700 disabled:opacity-60"
                  >
                    <HeartHandshake className="h-4 w-4" />
                    <span>{submitting ? 'Submitting Application...' : 'Request Adoption'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Caregiver Info */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Listed &amp; Cared For By
            </h3>
            <div className="mt-3 space-y-1">
              <p className="font-bold text-slate-900">
                {animal.shelter_name || animal.poster_name}
              </p>
              <p className="text-xs text-slate-500">
                Care Coordinator: {animal.poster_name}
              </p>
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-primary-600" />
                <span>
                  {animal.location}
                  {animal.city ? `, ${animal.city}` : ''}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
