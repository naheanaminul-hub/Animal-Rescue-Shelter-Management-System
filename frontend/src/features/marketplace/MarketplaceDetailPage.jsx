import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Edit3,
  EyeOff,
  Mail,
  MapPin,
  Package,
  PawPrint,
  Phone,
  RefreshCw,
  ShieldCheck,
  Syringe,
  Trash2,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  CATEGORY_LABELS,
  formatPriceBDT,
  LISTING_STATUS_META,
} from './MarketplaceCard';
import DetailPageSkeleton from '../../components/common/DetailPageSkeleton';

export default function MarketplaceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/marketplace/${id}`);
        if (isMounted) setListing(res.data?.data?.listing || null);
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Marketplace listing not found.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    load();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const canManage = Boolean(
    user && listing && (user.id === listing.seller_id || user.role === 'admin')
  );

  const handleStatusChange = async (nextStatus) => {
    if (!listing) return;
    setBusy(true);
    try {
      const res = await api.patch(`/marketplace/${listing.id}/status`, { status: nextStatus });
      setListing(res.data?.data?.listing || { ...listing, status: nextStatus });
      showToast(`Listing marked as ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update listing status.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!listing) return;
    setBusy(true);
    try {
      await api.delete(`/marketplace/${listing.id}`);
      showToast('Marketplace listing deleted.', 'info');
      navigate('/marketplace', { replace: true });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete listing.', 'error');
      setBusy(false);
    }
  };

  if (loading) {
    return <DetailPageSkeleton />;
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Listing Not Found</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          {error || 'This listing may have been removed or deactivated.'}
        </p>
        <Link
          to="/marketplace"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Marketplace</span>
        </Link>
      </div>
    );
  }

  const statusInfo = LISTING_STATUS_META[listing.status] || LISTING_STATUS_META.active;
  const contactPhone = listing.contact_phone || listing.seller_phone;
  const sellerInitials = (listing.seller_name || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="animate-fade-in space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-primary-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Pet Marketplace</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-100 px-3.5 py-1 text-xs font-bold text-slate-700">
            {CATEGORY_LABELS[listing.category] || listing.category}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-3.5 py-1 text-xs font-bold ring-1 ${statusInfo.soft}`}
          >
            {statusInfo.label}
          </span>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Main Showcase */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            {listing.image_url ? (
              <img
                src={listing.image_url}
                alt={listing.title}
                className="max-h-[460px] w-full bg-slate-100 object-cover"
              />
            ) : (
              <div className="flex h-72 w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-emerald-50/50 text-slate-400">
                {listing.category === 'pet' ? (
                  <PawPrint className="h-14 w-14 opacity-50" />
                ) : (
                  <Package className="h-14 w-14 opacity-50" />
                )}
                <p className="mt-2 text-sm font-medium">No photo provided</p>
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {listing.title}
                  </h1>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-slate-500">
                    <MapPin className="h-4 w-4 text-primary-600" />
                    <span>
                      {listing.location}
                      {listing.city ? `, ${listing.city}` : ''}
                    </span>
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-900 px-5 py-3 text-right text-white shadow-sm">
                  <p className="text-xl font-extrabold">{formatPriceBDT(listing.price)}</p>
                  {Boolean(listing.negotiable) && (
                    <p className="text-[11px] font-semibold text-emerald-300">Negotiable</p>
                  )}
                </div>
              </div>

              {Boolean(listing.vaccinated) && listing.category === 'pet' && (
                <div className="mt-4">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                    <Syringe className="h-3.5 w-3.5" />
                    <span>Vaccinated</span>
                  </span>
                </div>
              )}

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { label: 'Category', value: CATEGORY_LABELS[listing.category] || listing.category },
                  { label: 'Species', value: listing.species },
                  { label: 'Breed / Brand', value: listing.breed || 'Not specified' },
                  ...(listing.category === 'pet'
                    ? [
                        { label: 'Age', value: listing.age_label || 'Not specified' },
                        {
                          label: 'Gender',
                          value:
                            listing.gender
                              ? listing.gender.charAt(0).toUpperCase() + listing.gender.slice(1)
                              : 'Unknown',
                        },
                      ]
                    : []),
                  {
                    label: 'Posted On',
                    value: new Date(listing.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    }),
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

              <div className="mt-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Description
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                  {listing.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6 lg:col-span-5">
          {/* Seller Contact Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Seller Details
            </h2>

            <div className="mt-4 flex items-center gap-3.5">
              {listing.seller_avatar ? (
                <img
                  src={listing.seller_avatar}
                  alt={listing.seller_name}
                  className="h-12 w-12 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-600 text-sm font-bold text-white">
                  {sellerInitials}
                </div>
              )}
              <div>
                <p className="font-bold text-slate-900">{listing.seller_name}</p>
                <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  Listed{' '}
                  {new Date(listing.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>

            {listing.status !== 'active' && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                This listing is currently marked as <strong className="uppercase">{listing.status}</strong>.
              </div>
            )}

            <div className="mt-5 space-y-2.5">
              {contactPhone && (
                <a
                  href={`tel:${contactPhone}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call {contactPhone}</span>
                </a>
              )}

              {listing.seller_email && (
                <a
                  href={`mailto:${listing.seller_email}?subject=${encodeURIComponent(
                    `Marketplace Inquiry: ${listing.title}`
                  )}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  <Mail className="h-4 w-4 text-primary-600" />
                  <span>Email Seller</span>
                </a>
              )}
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-emerald-50/70 p-3.5 text-xs leading-relaxed text-emerald-900">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
              <p>
                Always inspect pets and vaccination records in person before paying, meet in safe
                locations, and never send advance payments to unverified accounts.
              </p>
            </div>
          </div>

          {/* Seller / Admin Listing Management */}
          {canManage && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                {user?.role === 'admin' && user.id !== listing.seller_id
                  ? 'Admin Listing Controls'
                  : 'Manage Your Listing'}
              </h2>

              <div className="mt-4 space-y-2.5">
                {listing.status !== 'sold' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStatusChange('sold')}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Mark as Sold</span>
                  </button>
                )}

                {listing.status !== 'active' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStatusChange('active')}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-60"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Reactivate Listing</span>
                  </button>
                )}

                {listing.status !== 'inactive' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStatusChange('inactive')}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-60"
                  >
                    <EyeOff className="h-4 w-4" />
                    <span>Deactivate Listing</span>
                  </button>
                )}

                <Link
                  to={`/marketplace/${listing.id}/edit`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Edit3 className="h-4 w-4" />
                  <span>Edit Listing</span>
                </Link>

                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete Listing</span>
                  </button>
                ) : (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-center">
                    <p className="text-xs font-semibold text-rose-800">
                      Permanently delete this listing?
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
                        disabled={busy}
                        onClick={handleDelete}
                        className="rounded-lg bg-rose-600 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                      >
                        {busy ? 'Deleting...' : 'Yes, Delete'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
