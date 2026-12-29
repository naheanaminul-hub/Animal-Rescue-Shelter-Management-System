import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, MapPin, PawPrint, Tag } from 'lucide-react';

export function formatReportDate(dateStr) {
  if (!dateStr) return 'Unknown date';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function LostFoundCard({ post }) {
  const isLost = post.post_type === 'lost';
  const isResolved = post.status === 'resolved';

  return (
    <Link
      to={`/lost-found/${post.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary-500/40 hover:shadow-lg"
    >
      {/* Image Header */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {post.image_url ? (
          <img
            src={post.image_url}
            alt={post.title}
            className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
              isResolved ? 'opacity-75 grayscale-[25%]' : ''
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200/70 text-slate-400">
            <PawPrint className="h-12 w-12 opacity-60" />
            <span className="mt-2 text-xs font-medium uppercase tracking-wider">No photo uploaded</span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide shadow-sm ${
              isLost
                ? 'bg-rose-600 text-white'
                : 'bg-primary-600 text-white'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            {isLost ? 'Missing' : 'Found'}
          </span>

          {isResolved ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/85 px-3 py-1 text-xs font-semibold text-emerald-300 backdrop-blur">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Reunited
            </span>
          ) : (
            post.reward && (
              <span className="rounded-full bg-amber-500/95 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
                Reward: {post.reward}
              </span>
            )
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-slate-700">
            <Tag className="h-3 w-3 text-slate-500" />
            {post.species}
          </span>
          {post.breed && (
            <span className="rounded-md bg-primary-50 px-2.5 py-1 text-primary-700">
              {post.breed}
            </span>
          )}
          {post.color && (
            <span className="rounded-md bg-slate-50 px-2 py-1 text-slate-500">
              {post.color}
            </span>
          )}
        </div>

        <h3 className="mt-3 line-clamp-1 text-lg font-bold text-slate-900 transition group-hover:text-primary-700">
          {post.title}
        </h3>

        {post.pet_name && (
          <p className="mt-0.5 text-xs font-semibold text-slate-500">
            Pet Name: <span className="text-slate-700">{post.pet_name}</span>
          </p>
        )}

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
          {post.description}
        </p>

        <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary-600" />
            <span className="truncate font-medium text-slate-700">
              {post.location}
              {post.city ? `, ${post.city}` : ''}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>
                {isLost ? 'Last seen' : 'Found'} {formatReportDate(post.event_date)}
              </span>
            </span>
            <span className="font-semibold text-primary-600 group-hover:underline">
              View Details
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
