import { ChevronLeft, ChevronRight, Inbox, Search } from 'lucide-react';

const STATUS_BADGE_MAP = {
  // Green
  active: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  approved: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  verified: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  rescued: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  resolved: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  found: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  // Amber
  pending: 'bg-amber-100 text-amber-800 ring-amber-200',
  dispatched: 'bg-amber-100 text-amber-800 ring-amber-200',
  suspended: 'bg-amber-100 text-amber-800 ring-amber-200',
  full: 'bg-amber-100 text-amber-800 ring-amber-200',
  medium: 'bg-amber-100 text-amber-800 ring-amber-200',
  high: 'bg-orange-100 text-orange-800 ring-orange-200',
  // Red
  rejected: 'bg-rose-100 text-rose-800 ring-rose-200',
  banned: 'bg-rose-100 text-rose-800 ring-rose-200',
  critical: 'bg-rose-100 text-rose-800 ring-rose-200',
  lost: 'bg-rose-100 text-rose-800 ring-rose-200',
  reported: 'bg-rose-100 text-rose-800 ring-rose-200',
  // Gray
  closed: 'bg-slate-200 text-slate-700 ring-slate-300',
  inactive: 'bg-slate-200 text-slate-700 ring-slate-300',
  cancelled: 'bg-slate-200 text-slate-700 ring-slate-300',
  sold: 'bg-slate-200 text-slate-700 ring-slate-300',
  low: 'bg-slate-100 text-slate-700 ring-slate-200',
  unverified: 'bg-amber-100 text-amber-800 ring-amber-200',
};

export function AdminStatusBadge({ status, label }) {
  const key = String(status || '').toLowerCase();
  const classes = STATUS_BADGE_MAP[key] || 'bg-slate-100 text-slate-700 ring-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ring-1 ${classes}`}
    >
      {label || String(status || '').replace('_', ' ')}
    </span>
  );
}

export default function AdminDataTable({
  search,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  filters,
  columns,
  rows,
  loading,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  pagination,
  onPageChange,
  renderRow,
}) {
  const total = pagination?.total || 0;
  const page = pagination?.page || 1;
  const limit = pagination?.limit || 10;
  const totalPages = pagination?.totalPages || 1;
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">{filters}</div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`whitespace-nowrap px-4 py-3.5 ${col.align === 'right' ? 'text-right' : ''}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white">
            {loading ? (
              Array.from({ length: 5 }).map((_, rowIdx) => (
                <tr key={rowIdx}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-4">
                      <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-14 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <Inbox className="h-6 w-6" />
                  </div>
                  <p className="mt-3 font-bold text-slate-800">{emptyTitle}</p>
                  <p className="mt-1 text-xs text-slate-500">{emptyDescription}</p>
                </td>
              </tr>
            ) : (
              rows.map((row) => renderRow(row))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-500 sm:flex-row">
        <span>
          Showing <strong className="text-slate-800">{start}</strong>–
          <strong className="text-slate-800">{end}</strong> of{' '}
          <strong className="text-slate-800">{total}</strong> records
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>
          <span className="px-2 font-semibold text-slate-700">
            Page {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
