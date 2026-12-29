import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Cpu,
  ImageOff,
  MapPin,
  RefreshCw,
  ScanSearch,
  Sparkles,
} from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { formatReportDate } from './LostFoundCard';

const CONFIDENCE_STYLES = {
  high: {
    badge: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
    bar: 'bg-emerald-500',
    label: 'High Match',
  },
  medium: {
    badge: 'bg-amber-100 text-amber-800 ring-amber-200',
    bar: 'bg-amber-500',
    label: 'Possible Match',
  },
  low: {
    badge: 'bg-slate-100 text-slate-700 ring-slate-200',
    bar: 'bg-slate-400',
    label: 'Weak Match',
  },
};

export default function AiMatchesPanel({ post }) {
  const { showToast } = useToast();
  const [sameSpeciesOnly, setSameSpeciesOnly] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const [matches, setMatches] = useState([]);
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState('');

  const oppositeLabel = post.post_type === 'lost' ? 'Found' : 'Missing';

  const handleRunScan = async () => {
    if (!post.image_url) return;
    setScanning(true);
    setError('');

    try {
      const response = await api.get(`/ai-matching/lost-found/${post.id}`, {
        params: { sameSpecies: sameSpeciesOnly },
      });
      const data = response.data?.data || {};
      setMatches(data.matches || []);
      setMeta(data.meta || null);
      setHasScanned(true);

      const count = (data.matches || []).length;
      if (count > 0) {
        showToast(`AI visual scan found ${count} potential match${count > 1 ? 'es' : ''}.`, 'success');
      } else {
        showToast(`AI scan completed — no matching ${oppositeLabel.toLowerCase()} pets found yet.`, 'info');
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Unable to run AI photo matching right now. Please try again shortly.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setScanning(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-primary-200/80 bg-white shadow-sm">
      {/* Panel Header */}
      <div className="bg-gradient-to-r from-primary-700 via-emerald-700 to-teal-800 p-6 text-white">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wide text-emerald-100 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Visual Pet Matching</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight">
              Find Potential {oppositeLabel} Matches
            </h2>
            <p className="text-xs leading-relaxed text-emerald-100/90 sm:text-sm">
              Compares coat colors, facial keypoints, and structure against active{' '}
              {oppositeLabel.toLowerCase()} pet photos using OpenCV computer vision.
            </p>
          </div>

          <button
            type="button"
            disabled={!post.image_url || scanning}
            onClick={handleRunScan}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-primary-700 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {scanning ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Scanning Photos...</span>
              </>
            ) : (
              <>
                <ScanSearch className="h-4 w-4" />
                <span>{hasScanned ? 'Re-Scan Matches' : 'Find AI Matches'}</span>
              </>
            )}
          </button>
        </div>

        {/* Scan Options Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-emerald-50">
            <input
              type="checkbox"
              checked={sameSpeciesOnly}
              onChange={(e) => setSameSpeciesOnly(e.target.checked)}
              className="h-4 w-4 rounded border-white/30 text-primary-600 focus:ring-0"
            />
            <span>Only compare {post.species} reports</span>
          </label>

          {meta && (
            <div className="inline-flex items-center gap-3 text-emerald-100/90">
              <span className="inline-flex items-center gap-1">
                <Cpu className="h-3.5 w-3.5" />
                Analyzed {meta.analyzedCount} photo{meta.analyzedCount === 1 ? '' : 's'}
              </span>
              {meta.processingMs > 0 && <span>• {meta.processingMs} ms</span>}
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-6">
        {!post.image_url ? (
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            <ImageOff className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
            <div>
              <p className="font-semibold text-slate-800">Photo required for AI matching</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Add a clear photo to this report to compare it automatically against active{' '}
                {oppositeLabel.toLowerCase()} listings.
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : scanning ? (
          <div className="space-y-3 py-4">
            <div className="flex items-center gap-3 text-sm font-semibold text-primary-700">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-200 border-t-primary-600" />
              <span>Analyzing coat colors, keypoints, and visual features...</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="flex gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3.5"
                >
                  <div className="h-20 w-20 shrink-0 animate-pulse rounded-xl bg-slate-200" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
                    <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : !hasScanned ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
              <ScanSearch className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-base font-bold text-slate-900">Ready to scan for matches</h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
              Click <strong>Find AI Matches</strong> above to compare this pet&apos;s photo against
              all active {oppositeLabel.toLowerCase()} reports and rank the closest visual matches.
            </p>
          </div>
        ) : matches.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
            <p className="font-bold text-slate-900">No strong visual matches found yet</p>
            <p className="mt-1 text-xs text-slate-500">
              {meta?.candidateCount === 0
                ? `There are currently no active ${oppositeLabel.toLowerCase()} ${
                    sameSpeciesOnly ? post.species.toLowerCase() + ' ' : ''
                  }reports with photos to compare.`
                : `We analyzed ${meta?.analyzedCount || 0} photo(s), but none scored high enough. Try unchecking "Only compare ${post.species} reports" or check back as new reports arrive.`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>
                Top {matches.length} visual match{matches.length === 1 ? '' : 'es'} ranked by
                similarity
              </span>
              <span>Click any card to inspect &amp; verify</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {matches.map((match) => {
                const style = CONFIDENCE_STYLES[match.confidence] || CONFIDENCE_STYLES.low;
                return (
                  <Link
                    key={match.id}
                    to={`/lost-found/${match.id}`}
                    className="group animate-fade-in flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-primary-400 hover:shadow-md"
                  >
                    <div className="flex gap-3.5 p-4">
                      <img
                        src={match.image_url}
                        alt={match.title}
                        className="h-24 w-24 shrink-0 rounded-xl border border-slate-100 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${style.badge}`}
                          >
                            {match.similarity_score}% • {style.label}
                          </span>
                        </div>

                        <h3 className="mt-1.5 line-clamp-1 text-sm font-bold text-slate-900 group-hover:text-primary-700">
                          {match.title}
                        </h3>

                        <div className="mt-1.5 space-y-1 text-xs text-slate-500">
                          <p className="flex items-center gap-1 truncate">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary-600" />
                            <span className="truncate">
                              {match.location}
                              {match.city ? `, ${match.city}` : ''}
                            </span>
                          </p>
                          <p className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span>{formatReportDate(match.event_date)}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Similarity Progress + OpenCV Metrics */}
                    <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-3">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                          style={{ width: `${Math.min(100, Math.max(4, match.similarity_score))}%` }}
                        />
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium text-slate-500">
                        <div className="flex flex-wrap gap-2">
                          <span>Color {match.color_score}%</span>
                          <span>•</span>
                          <span>Features {match.orb_score}%</span>
                          <span>•</span>
                          <span>Shape {match.structure_score}%</span>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-primary-600 transition group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
