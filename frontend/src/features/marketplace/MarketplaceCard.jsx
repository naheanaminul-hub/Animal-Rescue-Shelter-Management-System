import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  EyeOff,
  MapPin,
  Package,
  PawPrint,
  Store,
  Syringe,
  Tag,
} from 'lucide-react';

export const CATEGORY_LABELS = {
  pet: 'Pet Listing',
  food: 'Pet Food',
  accessories: 'Accessories',
  medicine: 'Care & Medicine',
  other: 'Other',
};

export const LISTING_STATUS_META = {
  active: {
    label: 'Available',
    badge: 'bg-primary-600 text-white',
    soft: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  },
  sold: {
    label: 'Sold',
    badge: 'bg-slate-900 text-amber-300',
    soft: 'bg-amber-100 text-amber-800 ring-amber-200',
  },
  inactive: {
    label: 'Inactive',
    badge: 'bg-slate-600 text-white',
    soft: 'bg-slate-200 text-slate-700 ring-slate-300',
  },
};

export function formatPriceBDT(price) {
  const num = Number(price || 0);
  if (!num || num <= 0) return 'Free / Rehoming';
  return `৳${num.toLocaleString('en-US')}`;
}

export default function MarketplaceCard({ listing }) {
  const statusInfo = LISTING_STATUS_META[listing.status] || LISTING_STATUS_META.active;
  const isSold = listing.status === 'sold';
  const isInactive = listing.status === 'inactive';

  return (
    <Link
      to={`/marketplace/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary-500/40 hover:shadow-lg"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {listing.image_url ? (
          <img
            src={listing.image_url}
            alt={listing.title}
            className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
              isSold || isInactive ? 'opacity-75 grayscale-[30%]' : ''
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-emerald-50/60 text-slate-400">
            {listing.category === 'pet' ? (
              <PawPrint className="h-12 w-12 opacity-60" />
            ) : (
              <Package className="h-12 w-12 opacity-60" />
            )}
            <span className="mt-2 text-xs font-medium uppercase tracking-wider">No photo</span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-sm backdrop-blur">
            <Store className="h-3 w-3 text-primary-600" />
            <span>{CATEGORY_LABELS[listing.category] || listing.category}</span>
          </span>

          {listing.status !== 'active' && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${statusInfo.badge}`}
            >
              {isSold ? <CheckCircle2 className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{statusInfo.label}</span>
            </span>
          )}
        </div>

        {/* Bottom Price Ribbon */}
        <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-xl bg-slate-900/90 px-3 py-1 text-sm font-extrabold text-white shadow backdrop-blur">
            {formatPriceBDT(listing.price)}
          </span>
          {Boolean(listing.negotiable) && listing.status === 'active' && (
            <span className="rounded-lg bg-emerald-500/95 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
              Negotiable
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          <span className="inline-flex items-center gap-1 rounded-md bg-primary-50 px-2.5 py-1 text-primary-700">
            <Tag className="h-3 w-3" />
            {listing.species}
          </span>
          {listing.breed && (
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700">
              {listing.breed}
            </span>
          )}
          {Boolean(listing.vaccinated) && listing.category === 'pet' && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-emerald-700">
              <Syringe className="h-3 w-3" />
              Vaccinated
            </span>
          )}
        </div>

        <h3 className="mt-3 line-clamp-1 text-lg font-extrabold text-slate-900 transition group-hover:text-primary-700">
          {listing.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
          {listing.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-slate-600">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary-600" />
            <span className="truncate font-medium">
              {listing.location}
              {listing.city ? `, ${listing.city}` : ''}
            </span>
          </span>
          <span className="shrink-0 font-bold text-primary-600 group-hover:underline">
            View Listing
          </span>
        </div>
      </div>
    </Link>
  );
}
