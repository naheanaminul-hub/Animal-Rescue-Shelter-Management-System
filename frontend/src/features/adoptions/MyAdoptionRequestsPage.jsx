import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Ban,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  HeartHandshake,
  Home,
  MapPin,
  PawPrint,
  XCircle,
} from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const REQUEST_STATUS_META = {
  pending: {
    label: 'Pending Review',
    classes: 'bg-amber-100 text-amber-800 ring-amber-200',
    Icon: Clock,
  },
  approved: {
    label: 'Approved',
    classes: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Not Selected',
    classes: 'bg-rose-100 text-rose-700 ring-rose-200',
    Icon: XCircle,
  },
  cancelled: {
    label: 'Cancelled',
    classes: 'bg-slate-100 text-slate-600 ring-slate-200',
    Icon: Ban,
  },
};

const LIVING_LABELS = {
  apartment: 'Apartment',
  house_with_yard: 'House with Yard',
  house_no_yard: 'House (No Yard)',
  other: 'Other',
};

export default function MyAdoptionRequestsPage() {
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('all');
  const [requests, setRequests] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/adoptions/requests/mine', {
        params: { status: statusFilter },
      });
      const data = response.data?.data || {};
      setRequests(data.requests || []);
      if (data.summary) setSummary(data.summary);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your adoption requests.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleCancel = async (requestId) => {
    setCancellingId(requestId);
    try {
      await api.patch(`/adoptions/requests/${requestId}/cancel`);
      showToast('Adoption request cancelled.', 'info');
      setConfirmCancelId(null);
      await fetchRequests();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel request.', 'error');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="animate-fade-in space-y-8 pb-10">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-7 text-white shadow-lg sm:p-10">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-300 backdrop-blur">
              <ClipboardList className="h-3.5 w-3.5" />
              <span>Application Tracker</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              My Adoption Requests
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Track the review status of every adoption application you have submitted, read
              shelter feedback, or cancel a pending request if your plans change.
            </p>
          </div>

          <Link
            to="/adoptions"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-500 lg:self-auto"
          >
            <HeartHandshake className="h-4 w-4" />
            <span>Browse Adoptable Pets</span>
          </Link>
        </div>

        {/* Summary KPIs */}
        <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Pending</p>
            <p className="mt-1 text-2xl font-bold text-amber-300">{summary.pending}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Approved</p>
            <p className="mt-1 text-2xl font-bold text-emerald-300">{summary.approved}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Not Selected</p>
            <p className="mt-1 text-2xl font-bold text-rose-300">{summary.rejected}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Cancelled</p>
            <p className="mt-1 text-2xl font-bold text-slate-200">{summary.cancelled}</p>
          </div>
        </div>
      </section>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <span className="text-sm font-bold text-slate-800">
          Showing {requests.length} application{requests.length === 1 ? '' : 's'}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {['all', 'pending', 'approved', 'rejected', 'cancelled'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                statusFilter === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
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
            <div
              key={n}
              className="h-44 animate-pulse rounded-3xl border border-slate-200 bg-white p-6"
            />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <PawPrint className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900">No adoption requests found</h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-500">
            {statusFilter !== 'all'
              ? `You don't have any ${statusFilter} adoption applications right now.`
              : 'Explore our Adoption Gallery and submit an application when you find a pet that matches your home.'}
          </p>
          <Link
            to="/adoptions"
            className="mt-6 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
          >
            Browse Adoptable Animals
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {requests.map((reqItem) => {
            const badge = REQUEST_STATUS_META[reqItem.status] || REQUEST_STATUS_META.pending;
            const StatusIcon = badge.Icon;
            const isPending = reqItem.status === 'pending';

            return (
              <article
                key={reqItem.id}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:border-slate-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
                  <div className="flex items-center gap-3.5">
                    {reqItem.animal_image_url ? (
                      <img
                        src={reqItem.animal_image_url}
                        alt={reqItem.animal_name}
                        className="h-14 w-14 rounded-2xl border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-primary-600">
                        <PawPrint className="h-6 w-6" />
                      </div>
                    )}
                    <div>
                      <Link
                        to={`/adoptions/${reqItem.animal_id}`}
                        className="inline-flex items-center gap-1.5 text-lg font-extrabold text-slate-900 transition hover:text-primary-700"
                      >
                        <span>{reqItem.animal_name}</span>
                        <ExternalLink className="h-4 w-4 text-slate-400" />
                      </Link>
                      <p className="text-xs text-slate-500">
                        {reqItem.animal_species}
                        {reqItem.animal_breed ? ` • ${reqItem.animal_breed}` : ''} •{' '}
                        {reqItem.animal_shelter_name || reqItem.animal_location}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ring-1 ${badge.classes}`}
                  >
                    <StatusIcon className="h-3.5 w-3.5" />
                    <span>{badge.label}</span>
                  </span>
                </div>

                <div className="grid gap-6 p-6 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-8">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Applied{' '}
                        {new Date(reqItem.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Home className="h-3.5 w-3.5 text-primary-600" />
                        {LIVING_LABELS[reqItem.living_situation] || reqItem.living_situation}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {reqItem.applicant_address}
                      </span>
                    </div>

                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Your Application Note
                      </p>
                      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                        {reqItem.reason}
                      </p>
                      {reqItem.experience_notes && (
                        <p className="mt-2.5 border-t border-slate-200/70 pt-2 text-xs text-slate-600">
                          <strong>Pet Experience:</strong> {reqItem.experience_notes}
                        </p>
                      )}
                    </div>

                    {reqItem.reviewer_notes && (
                      <div
                        className={`rounded-2xl border p-4 text-xs ${
                          reqItem.status === 'approved'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        <p className="font-bold">
                          Shelter Feedback
                          {reqItem.reviewer_name ? ` (${reqItem.reviewer_name})` : ''}:
                        </p>
                        <p className="mt-1 leading-relaxed">{reqItem.reviewer_notes}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-between gap-3 lg:col-span-4">
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs text-slate-600">
                      <p className="font-bold text-slate-800">Animal Availability</p>
                      <p className="mt-1 capitalize">
                        Current Status:{' '}
                        <strong className="text-slate-900">{reqItem.animal_status}</strong>
                      </p>
                      <p className="mt-1">Phone Provided: {reqItem.applicant_phone}</p>
                      <p className="mt-1">
                        Other Pets: {reqItem.has_other_pets ? 'Yes' : 'No'}
                      </p>
                    </div>

                    {isPending && (
                      <div>
                        {confirmCancelId !== reqItem.id ? (
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(reqItem.id)}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            <span>Cancel Pending Request</span>
                          </button>
                        ) : (
                          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-center">
                            <p className="text-xs font-semibold text-rose-800">
                              Cancel this adoption request?
                            </p>
                            <div className="mt-2.5 grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(null)}
                                className="rounded-lg border border-slate-200 bg-white py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                Keep It
                              </button>
                              <button
                                type="button"
                                disabled={cancellingId === reqItem.id}
                                onClick={() => handleCancel(reqItem.id)}
                                className="rounded-lg bg-rose-600 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                              >
                                {cancellingId === reqItem.id ? 'Cancelling...' : 'Yes, Cancel'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
