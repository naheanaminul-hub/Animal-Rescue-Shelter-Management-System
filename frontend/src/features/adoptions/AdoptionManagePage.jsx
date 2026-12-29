import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Edit3,
  ExternalLink,
  Home,
  Mail,
  PawPrint,
  Phone,
  Plus,
  Settings2,
  Trash2,
  XCircle,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatFee, STATUS_META } from './AdoptionAnimalCard';
import AnimalListingModal from './AnimalListingModal';

const REQ_BADGES = {
  pending: 'bg-amber-100 text-amber-800 ring-amber-200',
  approved: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  rejected: 'bg-rose-100 text-rose-700 ring-rose-200',
  cancelled: 'bg-slate-100 text-slate-600 ring-slate-200',
};

const LIVING_LABELS = {
  apartment: 'Apartment',
  house_with_yard: 'House with Yard',
  house_no_yard: 'House (No Yard)',
  other: 'Other',
};

export default function AdoptionManagePage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('requests'); // requests | listings
  const [reqStatusFilter, setReqStatusFilter] = useState('all');

  const [requests, setRequests] = useState([]);
  const [reqSummary, setReqSummary] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [notesById, setNotesById] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [reqRes, animRes] = await Promise.all([
        api.get('/adoptions/requests', { params: { status: reqStatusFilter } }),
        api.get('/adoptions/animals/manage'),
      ]);
      const reqData = reqRes.data?.data || {};
      const animData = animRes.data?.data || {};
      setRequests(reqData.requests || []);
      if (reqData.summary) setReqSummary(reqData.summary);
      setAnimals(animData.animals || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load adoption management data.');
    } finally {
      setLoading(false);
    }
  }, [reqStatusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleReview = async (requestId, decision) => {
    setBusyId(requestId);
    try {
      const response = await api.patch(`/adoptions/requests/${requestId}/review`, {
        status: decision,
        reviewer_notes: notesById[requestId] || '',
      });
      showToast(
        response.data?.message ||
          (decision === 'approved' ? 'Adoption approved!' : 'Application rejected.'),
        decision === 'approved' ? 'success' : 'info'
      );
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not review application.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteAnimal = async (animalId) => {
    setBusyId(animalId);
    try {
      await api.delete(`/adoptions/animals/${animalId}`);
      showToast('Animal listing deleted.', 'info');
      setConfirmDeleteId(null);
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete animal listing.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="animate-fade-in space-y-8 pb-12">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-7 text-white shadow-lg sm:p-10">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-300 backdrop-blur">
              <Settings2 className="h-3.5 w-3.5" />
              <span>
                {user?.role === 'admin' ? 'Admin Adoption Control' : 'Shelter Adoption Management'}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Manage Adoptions &amp; Applications
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Publish and maintain adoptable animal profiles, screen incoming adoption
              applications, and approve safe permanent homes.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingAnimal(null);
              setModalOpen(true);
            }}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-primary-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-500 lg:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Add Adoptable Animal</span>
          </button>
        </div>

        {/* KPI Bar */}
        <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Pending Applications</p>
            <p className="mt-1 text-2xl font-bold text-amber-300">{reqSummary.pending}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Approved Adoptions</p>
            <p className="mt-1 text-2xl font-bold text-emerald-300">{reqSummary.approved}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Managed Animals</p>
            <p className="mt-1 text-2xl font-bold text-white">{animals.length}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Total Applications</p>
            <p className="mt-1 text-2xl font-bold text-slate-200">{reqSummary.total}</p>
          </div>
        </div>
      </section>

      {/* Tabs Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('requests')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
              activeTab === 'requests'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardCheck className="h-4 w-4 text-primary-600" />
            <span>Applications Review</span>
            {reqSummary.pending > 0 && (
              <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
                {reqSummary.pending}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('listings')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
              activeTab === 'listings'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PawPrint className="h-4 w-4 text-primary-600" />
            <span>Animal Listings ({animals.length})</span>
          </button>
        </div>

        {activeTab === 'requests' && (
          <div className="flex flex-wrap gap-1.5">
            {['all', 'pending', 'approved', 'rejected', 'cancelled'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setReqStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition ${
                  reqStatusFilter === st
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-3xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : activeTab === 'requests' ? (
        requests.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <ClipboardCheck className="h-10 w-10 text-primary-500" />
            <h2 className="mt-3 text-lg font-bold text-slate-900">No adoption applications yet</h2>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Incoming adoption applications for your animal listings will appear here for review.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {requests.map((reqItem) => {
              const canReview =
                reqItem.status === 'pending' && reqItem.animal_status !== 'adopted';
              const isBusy = busyId === reqItem.id;

              return (
                <article
                  key={reqItem.id}
                  className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
                    <div className="flex items-center gap-3.5">
                      {reqItem.animal_image_url ? (
                        <img
                          src={reqItem.animal_image_url}
                          alt={reqItem.animal_name}
                          className="h-12 w-12 rounded-xl border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-primary-600">
                          <PawPrint className="h-5 w-5" />
                        </div>
                      )}
                      <div>
                        <Link
                          to={`/adoptions/${reqItem.animal_id}`}
                          className="inline-flex items-center gap-1.5 font-extrabold text-slate-900 hover:text-primary-700"
                        >
                          <span>{reqItem.animal_name}</span>
                          <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                        </Link>
                        <p className="text-xs text-slate-500">
                          {reqItem.animal_species}
                          {reqItem.animal_breed ? ` • ${reqItem.animal_breed}` : ''} • Listing
                          status:{' '}
                          <strong className="capitalize text-slate-700">
                            {reqItem.animal_status}
                          </strong>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${
                        REQ_BADGES[reqItem.status] || REQ_BADGES.pending
                      }`}
                    >
                      {reqItem.status === 'pending' && <Clock className="h-3.5 w-3.5" />}
                      {reqItem.status === 'approved' && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {reqItem.status === 'rejected' && <XCircle className="h-3.5 w-3.5" />}
                      <span>{reqItem.status}</span>
                    </span>
                  </div>

                  <div className="grid gap-6 p-6 lg:grid-cols-12">
                    <div className="space-y-3 lg:col-span-8">
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                        <span>
                          Applicant:{' '}
                          <strong className="text-slate-900">{reqItem.applicant_name}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(reqItem.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                        <a
                          href={`tel:${reqItem.applicant_phone}`}
                          className="inline-flex items-center gap-1 font-semibold text-primary-700 hover:underline"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span>{reqItem.applicant_phone}</span>
                        </a>
                        {reqItem.applicant_email && (
                          <a
                            href={`mailto:${reqItem.applicant_email}`}
                            className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-primary-700"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span>{reqItem.applicant_email}</span>
                          </a>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                          <Home className="h-3.5 w-3.5 text-primary-600" />
                          {LIVING_LABELS[reqItem.living_situation] || reqItem.living_situation}
                        </span>
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                          Other Pets: {reqItem.has_other_pets ? 'Yes' : 'No'}
                        </span>
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-600">
                          Address: {reqItem.applicant_address}
                        </span>
                      </div>

                      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Adoption Motivation
                        </p>
                        <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                          {reqItem.reason}
                        </p>
                        {reqItem.experience_notes && (
                          <p className="mt-2.5 border-t border-slate-200/70 pt-2 text-xs text-slate-600">
                            <strong>Experience:</strong> {reqItem.experience_notes}
                          </p>
                        )}
                      </div>

                      {reqItem.reviewer_notes && (
                        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3.5 text-xs text-slate-700">
                          <strong>Reviewer Note:</strong> {reqItem.reviewer_notes}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col justify-end lg:col-span-4">
                      {canReview ? (
                        <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                          <label
                            htmlFor={`adopt-note-${reqItem.id}`}
                            className="block text-xs font-bold text-slate-700"
                          >
                            Decision Note (optional)
                          </label>
                          <textarea
                            id={`adopt-note-${reqItem.id}`}
                            rows={2}
                            value={notesById[reqItem.id] || ''}
                            onChange={(e) =>
                              setNotesById((prev) => ({ ...prev, [reqItem.id]: e.target.value }))
                            }
                            placeholder="Pickup schedule or feedback..."
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleReview(reqItem.id, 'approved')}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-primary-700 disabled:opacity-60"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleReview(reqItem.id, 'rejected')}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                            >
                              <XCircle className="h-4 w-4" />
                              <span>Reject</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-center text-xs text-slate-500">
                          {reqItem.status === 'pending' && reqItem.animal_status === 'adopted'
                            ? 'Animal is already adopted.'
                            : `Decision finalized (${reqItem.status}).`}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : animals.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <PawPrint className="h-10 w-10 text-primary-500" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">No adoptable animals listed yet</h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Click &ldquo;Add Adoptable Animal&rdquo; to publish a pet profile to the adoption
            gallery.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {animals.map((animal) => {
            const st = STATUS_META[animal.status] || STATUS_META.available;
            return (
              <div
                key={animal.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="relative aspect-[4/3] bg-slate-100">
                  {animal.image_url ? (
                    <img
                      src={animal.image_url}
                      alt={animal.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-300">
                      <PawPrint className="h-12 w-12" />
                    </div>
                  )}
                  <span
                    className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${st.badge}`}
                  >
                    {st.label}
                  </span>
                  {Number(animal.pending_requests_count) > 0 && (
                    <span className="absolute right-3 top-3 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
                      {animal.pending_requests_count} pending
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">{animal.name}</h3>
                      <p className="text-xs font-medium text-slate-500">
                        {animal.species}
                        {animal.breed ? ` • ${animal.breed}` : ''} • {formatFee(animal.adoption_fee)}
                      </p>
                    </div>
                  </div>

                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600">
                    {animal.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                    <Link
                      to={`/adoptions/${animal.id}`}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>View</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingAnimal(animal);
                        setModalOpen(true);
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-primary-200 bg-primary-50 px-3 py-2 text-xs font-bold text-primary-700 hover:bg-primary-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>

                    {confirmDeleteId !== animal.id ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(animal.id)}
                        className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                        aria-label={`Delete ${animal.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === animal.id}
                        onClick={() => handleDeleteAnimal(animal.id)}
                        className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                      >
                        Confirm
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AnimalListingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingAnimal={editingAnimal}
        onSaved={() => loadData()}
      />
    </div>
  );
}
