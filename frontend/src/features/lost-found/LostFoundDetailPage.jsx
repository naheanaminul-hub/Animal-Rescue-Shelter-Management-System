import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Inbox,
  Mail,
  MapPin,
  PawPrint,
  Phone,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatReportDate } from './LostFoundCard';
import AiMatchesPanel from './AiMatchesPanel';
import OwnershipClaimModal from '../claims/OwnershipClaimModal';
import DetailPageSkeleton from '../../components/common/DetailPageSkeleton';

export default function LostFoundDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [post, setPost] = useState(null);
  const [postClaims, setPostClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [claimModalOpen, setClaimModalOpen] = useState(false);

  const fetchPostAndClaims = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/lost-found/${id}`);
      const loadedPost = response.data?.data?.post || null;
      setPost(loadedPost);

      if (loadedPost && isAuthenticated) {
        try {
          const claimsRes = await api.get(`/claims/post/${id}`);
          setPostClaims(claimsRes.data?.data?.claims || []);
        } catch {
          setPostClaims([]);
        }
      } else {
        setPostClaims([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Report not found.');
    } finally {
      setLoading(false);
    }
  }, [id, isAuthenticated]);

  useEffect(() => {
    fetchPostAndClaims();
  }, [fetchPostAndClaims]);

  const canManage = Boolean(user && post && (user.id === post.user_id || user.role === 'admin'));
  const myExistingClaim = postClaims.find((c) => c.claimant_id === user?.id);
  const pendingClaimsCount = postClaims.filter((c) => c.status === 'pending').length;

  const handleToggleStatus = async () => {
    if (!post) return;
    setActionLoading(true);
    setError('');
    try {
      const nextStatus = post.status === 'active' ? 'resolved' : 'active';
      const response = await api.patch(`/lost-found/${post.id}/status`, { status: nextStatus });
      setPost(response.data?.data?.post || { ...post, status: nextStatus });
      showToast(
        nextStatus === 'resolved'
          ? 'Report marked as reunited!'
          : 'Report reopened as active.',
        'success'
      );
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update report status.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!post) return;
    setActionLoading(true);
    setError('');
    try {
      await api.delete(`/lost-found/${post.id}`);
      showToast('Report deleted successfully.', 'info');
      navigate('/lost-found', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete report.';
      setError(msg);
      showToast(msg, 'error');
      setActionLoading(false);
    }
  };

  if (loading) {
    return <DetailPageSkeleton />;
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Report Not Found</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          {error || 'This lost & found report may have been removed.'}
        </p>
        <Link
          to="/lost-found"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Lost &amp; Found</span>
        </Link>
      </div>
    );
  }

  const isLost = post.post_type === 'lost';
  const isResolved = post.status === 'resolved';
  const contactPhone = post.contact_phone || post.reporter_phone;
  const reporterInitials = (post.reporter_name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="animate-fade-in space-y-8 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/lost-found"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-primary-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Lost &amp; Found Board</span>
        </Link>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wide ${
              isLost ? 'bg-rose-100 text-rose-700' : 'bg-primary-100 text-primary-800'
            }`}
          >
            {isLost ? 'Missing Pet' : 'Found Pet'}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wide ${
              isResolved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {isResolved ? 'Reunited / Resolved' : 'Active Search'}
          </span>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Main Content */}
        <div className="space-y-8 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            {post.image_url ? (
              <img
                src={post.image_url}
                alt={post.title}
                className="max-h-[460px] w-full bg-slate-100 object-cover"
              />
            ) : (
              <div className="flex h-72 w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200/70 text-slate-400">
                <PawPrint className="h-14 w-14 opacity-50" />
                <p className="mt-2 text-sm font-medium">No photo provided for this report</p>
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {post.title}
                  </h1>
                  {post.pet_name && (
                    <p className="mt-1 text-sm font-semibold text-primary-700">
                      Pet Name: {post.pet_name}
                    </p>
                  )}
                </div>

                {post.reward && isLost && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3.5 py-2 text-sm font-bold text-amber-800 ring-1 ring-amber-200">
                    <Award className="h-4 w-4 text-amber-600" />
                    <span>Reward: {post.reward}</span>
                  </div>
                )}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { label: 'Species', value: post.species },
                  { label: 'Breed', value: post.breed || 'Not specified' },
                  { label: 'Color / Markings', value: post.color || 'Not specified' },
                  {
                    label: 'Gender',
                    value: post.gender
                      ? post.gender.charAt(0).toUpperCase() + post.gender.slice(1)
                      : 'Unknown',
                  },
                  { label: 'Estimated Age', value: post.age_estimate || 'Not specified' },
                  {
                    label: isLost ? 'Date Lost' : 'Date Found',
                    value: formatReportDate(post.event_date),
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

              <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {isLost ? 'Last Seen Location' : 'Found Location'}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {post.location}
                      {post.city ? `, ${post.city}` : ''}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Description &amp; Notes
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                  {post.description}
                </p>
              </div>
            </div>
          </div>

          {/* Sprint 4: AI Visual Pet Matcher Panel */}
          <AiMatchesPanel post={post} />
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6 lg:col-span-5">
          {/* Ownership Claim Card (for non-owners) */}
          {!canManage && !isResolved && (
            <div className="rounded-3xl border border-primary-200 bg-gradient-to-br from-primary-50/90 via-white to-white p-6 shadow-sm">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-sm">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    {isLost ? 'Recognize or Found This Pet?' : 'Is This Your Pet?'}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Submit a verified ownership claim with identifying details or a proof photo so
                    the reporter can confirm and coordinate a safe reunion.
                  </p>
                </div>
              </div>

              <div className="mt-5">
                {!isAuthenticated ? (
                  <Link
                    to="/login"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Sign In to Claim Ownership</span>
                  </Link>
                ) : myExistingClaim ? (
                  <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
                      <Clock className="h-4 w-4 text-amber-600" />
                      <span>
                        Your Claim Status:{' '}
                        <span className="capitalize">{myExistingClaim.status}</span>
                      </span>
                    </div>
                    <p className="text-xs text-amber-800">
                      You have already submitted an ownership verification request for this report.
                    </p>
                    <Link
                      to="/claims"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-700 hover:underline"
                    >
                      <span>Track in Ownership Claims Dashboard</span>
                    </Link>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setClaimModalOpen(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>{isLost ? 'Submit Reunion Verification' : 'Claim Ownership'}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Reporter Contact Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Reported By
            </h2>

            <div className="mt-4 flex items-center gap-3.5">
              {post.reporter_avatar ? (
                <img
                  src={post.reporter_avatar}
                  alt={post.reporter_name}
                  className="h-12 w-12 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-600 text-sm font-bold text-white">
                  {reporterInitials}
                </div>
              )}
              <div>
                <p className="font-bold text-slate-900">{post.reporter_name}</p>
                <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  Posted{' '}
                  {new Date(post.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              {contactPhone && (
                <a
                  href={`tel:${contactPhone}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call {contactPhone}</span>
                </a>
              )}

              {post.reporter_email && (
                <a
                  href={`mailto:${post.reporter_email}?subject=${encodeURIComponent(
                    `Regarding: ${post.title}`
                  )}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  <Mail className="h-4 w-4 text-primary-600" />
                  <span>Email Reporter</span>
                </a>
              )}
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-emerald-50/70 p-3.5 text-xs leading-relaxed text-emerald-900">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
              <p>
                For everyone&apos;s safety, meet in a public place or trusted vet clinic when
                reuniting a pet, and always verify ownership photos or vaccination records.
              </p>
            </div>
          </div>

          {/* Owner / Admin Management Card */}
          {canManage && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Manage Your Report
              </h2>

              <div className="mt-4 space-y-2.5">
                <Link
                  to="/claims"
                  className="flex w-full items-center justify-between rounded-xl border border-primary-200 bg-primary-50/70 px-4 py-2.5 text-sm font-semibold text-primary-800 transition hover:bg-primary-100"
                >
                  <span className="inline-flex items-center gap-2">
                    <Inbox className="h-4 w-4 text-primary-600" />
                    <span>Review Ownership Claims</span>
                  </span>
                  <span className="rounded-full bg-primary-600 px-2.5 py-0.5 text-xs font-bold text-white">
                    {pendingClaimsCount}
                  </span>
                </Link>

                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={handleToggleStatus}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${
                    isResolved
                      ? 'border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  {isResolved ? (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      <span>Reopen as Active</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Mark as Reunited / Resolved</span>
                    </>
                  )}
                </button>

                <Link
                  to={`/lost-found/${post.id}/edit`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Edit3 className="h-4 w-4" />
                  <span>Edit Details</span>
                </Link>

                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete Report</span>
                  </button>
                ) : (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-center">
                    <p className="text-xs font-semibold text-rose-800">
                      Permanently delete this report?
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={handleDelete}
                        className="rounded-lg bg-rose-600 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                      >
                        {actionLoading ? 'Deleting...' : 'Yes, Delete'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <OwnershipClaimModal
        post={post}
        isOpen={claimModalOpen}
        onClose={() => setClaimModalOpen(false)}
        onSubmitted={(created) => {
          if (created) {
            setPostClaims((prev) => [created, ...prev]);
          }
        }}
      />
    </div>
  );
}
