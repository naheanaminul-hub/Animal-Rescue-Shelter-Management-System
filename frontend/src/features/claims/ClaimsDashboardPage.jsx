import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  Mail,
  Phone,
  Send,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const STATUS_BADGE = {
  pending: {
    classes: 'bg-amber-100 text-amber-800 ring-amber-200',
    Icon: Clock,
    label: 'Pending Review',
  },
  approved: {
    classes: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
    Icon: CheckCircle2,
    label: 'Approved & Reunited',
  },
  rejected: {
    classes: 'bg-rose-100 text-rose-700 ring-rose-200',
    Icon: XCircle,
    label: 'Rejected',
  },
};

export default function ClaimsDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [scope, setScope] = useState('received'); // received | submitted
  const [statusFilter, setStatusFilter] = useState('all'); // all | pending | approved | rejected
  const [claims, setClaims] = useState([]);
  const [summary, setSummary] = useState({
    received: { total: 0, pending: 0, approved: 0, rejected: 0 },
    submitted: { total: 0, pending: 0, approved: 0, rejected: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [notesById, setNotesById] = useState({});
  const [actionId, setActionId] = useState(null);
  const [lightboxUrl, setLightboxUrl] = useState('');

  const fetchClaims = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/claims', {
        params: { scope, status: statusFilter },
      });
      const data = response.data?.data || {};
      setClaims(data.claims || []);
      if (data.summary) setSummary(data.summary);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load ownership claims.');
    } finally {
      setLoading(false);
    }
  }, [scope, statusFilter]);

  useEffect(() => {
    fetchClaims();
  }, [fetchClaims]);

  const handleReview = async (claimId, decision) => {
    setActionId(claimId);
    try {
      const response = await api.patch(`/claims/${claimId}/review`, {
        status: decision,
        reviewer_notes: notesById[claimId] || '',
      });
      showToast(
        response.data?.message ||
          (decision === 'approved' ? 'Claim approved!' : 'Claim rejected.'),
        decision === 'approved' ? 'success' : 'info'
      );
      await fetchClaims();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not process review.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleWithdraw = async (claimId) => {
    setActionId(claimId);
    try {
      await api.delete(`/claims/${claimId}`);
      showToast('Ownership claim withdrawn.', 'info');
      await fetchClaims();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not withdraw claim.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const activeStats = scope === 'received' ? summary.received : summary.submitted;

  return (
    <div className="space-y-8 pb-10">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-7 text-white shadow-lg sm:p-10">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-300 backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Verified Pet Reunion Center</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ownership Claims &amp; Verification
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Review ownership proof submitted for your lost &amp; found reports, approve safe pet
              reunions, and track the status of claims you have submitted.
            </p>
          </div>

          <Link
            to="/lost-found"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-500 lg:self-auto"
          >
            <span>Browse Lost &amp; Found</span>
            <ExternalLink className="h-4 w-4" />
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Pending Review</p>
            <p className="mt-1 text-2xl font-bold text-amber-300">{activeStats.pending}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Approved Reunions</p>
            <p className="mt-1 text-2xl font-bold text-emerald-300">{activeStats.approved}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Rejected</p>
            <p className="mt-1 text-2xl font-bold text-rose-300">{activeStats.rejected}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Total Claims</p>
            <p className="mt-1 text-2xl font-bold text-white">{activeStats.total}</p>
          </div>
        </div>
      </section>

      {/* Controls Bar */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setScope('received')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              scope === 'received'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Inbox className="h-4 w-4 text-primary-600" />
            <span>{user?.role === 'admin' ? 'All Incoming Claims' : 'Claims to Review'}</span>
            {summary.received.pending > 0 && (
              <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
                {summary.received.pending}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setScope('submitted')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              scope === 'submitted'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Send className="h-4 w-4 text-primary-600" />
            <span>My Submitted Claims</span>
            {summary.submitted.total > 0 && (
              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-bold text-slate-700">
                {summary.submitted.total}
              </span>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['all', 'pending', 'approved', 'rejected'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Claims List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-3xl border border-slate-200 bg-white p-6"
            />
          ))}
        </div>
      ) : claims.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900">
            {scope === 'received'
              ? 'No incoming ownership claims yet'
              : 'You have not submitted any claims yet'}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-500">
            {scope === 'received'
              ? 'When someone submits proof to claim a pet from your Lost & Found posts, their verification request will appear here.'
              : 'Browse the Lost & Found board and click "Claim Ownership" on a matching pet report to start the verification process.'}
          </p>
          <Link
            to="/lost-found"
            className="mt-6 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
          >
            Explore Lost &amp; Found Board
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {claims.map((claim) => {
            const badge = STATUS_BADGE[claim.status] || STATUS_BADGE.pending;
            const StatusIcon = badge.Icon;
            const canReviewClaim =
              claim.status === 'pending' &&
              (claim.post_owner_id === user?.id || user?.role === 'admin');
            const canWithdraw =
              claim.status === 'pending' && claim.claimant_id === user?.id;
            const isBusy = actionId === claim.id;

            return (
              <article
                key={claim.id}
                className="animate-fade-in overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:border-slate-300"
              >
                {/* Top Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
                  <div className="flex items-center gap-3.5">
                    {claim.post_image_url ? (
                      <img
                        src={claim.post_image_url}
                        alt={claim.post_title}
                        className="h-12 w-12 rounded-xl border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-200 text-slate-500">
                        <ImageIcon className="h-5 w-5" />
                      </div>
                    )}
                    <div>
                      <Link
                        to={`/lost-found/${claim.post_id}`}
                        className="inline-flex items-center gap-1.5 text-base font-bold text-slate-900 transition hover:text-primary-700"
                      >
                        <span>{claim.post_title}</span>
                        <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                      </Link>
                      <p className="text-xs text-slate-500">
                        {claim.post_type === 'found' ? 'Found' : 'Missing'} {claim.species}
                        {claim.breed ? ` • ${claim.breed}` : ''} • {claim.post_location}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${badge.classes}`}
                  >
                    <StatusIcon className="h-3.5 w-3.5" />
                    <span>{badge.label}</span>
                  </span>
                </div>

                {/* Main Content */}
                <div className="grid gap-6 p-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-8">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                      <span>
                        Claimant:{' '}
                        <strong className="text-slate-900">{claim.claimant_name}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Submitted{' '}
                        {new Date(claim.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      {(claim.contact_phone || claim.claimant_profile_phone) && (
                        <a
                          href={`tel:${claim.contact_phone || claim.claimant_profile_phone}`}
                          className="inline-flex items-center gap-1 font-semibold text-primary-700 hover:underline"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span>{claim.contact_phone || claim.claimant_profile_phone}</span>
                        </a>
                      )}
                      {claim.claimant_email && (
                        <a
                          href={`mailto:${claim.claimant_email}`}
                          className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-primary-700"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>{claim.claimant_email}</span>
                        </a>
                      )}
                    </div>

                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Proof of Ownership Description
                      </p>
                      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                        {claim.proof_description}
                      </p>
                      {claim.identifying_marks && (
                        <p className="mt-3 border-t border-slate-200/70 pt-2.5 text-xs text-slate-600">
                          <strong className="text-slate-800">Identifying Marks:</strong>{' '}
                          {claim.identifying_marks}
                        </p>
                      )}
                    </div>

                    {claim.reviewer_notes && (
                      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-xs text-slate-700">
                        <p className="font-bold text-slate-900">
                          Reviewer Notes
                          {claim.reviewer_name ? ` (${claim.reviewer_name})` : ''}:
                        </p>
                        <p className="mt-1 leading-relaxed">{claim.reviewer_notes}</p>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Proof Photo + Review Actions */}
                  <div className="flex flex-col justify-between gap-4 lg:col-span-4">
                    {claim.proof_image_url ? (
                      <div>
                        <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                          Supporting Proof Photo
                        </p>
                        <button
                          type="button"
                          onClick={() => setLightboxUrl(claim.proof_image_url)}
                          className="group relative block w-full overflow-hidden rounded-2xl border border-slate-200"
                        >
                          <img
                            src={claim.proof_image_url}
                            alt="Ownership proof"
                            className="h-40 w-full object-cover transition duration-200 group-hover:scale-105"
                          />
                          <span className="absolute bottom-2 right-2 rounded-lg bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                            Click to enlarge
                          </span>
                        </button>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-400">
                        No proof photo attached
                      </div>
                    )}

                    {canReviewClaim && (
                      <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                        <label
                          htmlFor={`notes-${claim.id}`}
                          className="block text-xs font-bold text-slate-700"
                        >
                          Verification Note (optional)
                        </label>
                        <textarea
                          id={`notes-${claim.id}`}
                          rows={2}
                          value={notesById[claim.id] || ''}
                          onChange={(e) =>
                            setNotesById((prev) => ({ ...prev, [claim.id]: e.target.value }))
                          }
                          placeholder="Add pickup instructions or reason..."
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleReview(claim.id, 'approved')}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-primary-700 disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleReview(claim.id, 'rejected')}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                          >
                            <XCircle className="h-4 w-4" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {canWithdraw && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleWithdraw(claim.id)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/60 px-4 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{isBusy ? 'Withdrawing...' : 'Withdraw Claim'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Proof Image Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxUrl('')}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxUrl('')}
              className="absolute right-3 top-3 rounded-full bg-slate-900/80 p-2 text-white transition hover:bg-slate-800"
              aria-label="Close image preview"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxUrl}
              alt="Enlarged ownership proof"
              className="max-h-[85vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
