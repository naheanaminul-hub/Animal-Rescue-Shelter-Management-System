import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, X } from 'lucide-react';

const TONE_META = {
  danger: {
    iconWrap: 'bg-rose-50 text-rose-600',
    btn: 'bg-rose-600 hover:bg-rose-700 text-white',
    Icon: ShieldAlert,
  },
  warning: {
    iconWrap: 'bg-amber-50 text-amber-600',
    btn: 'bg-amber-600 hover:bg-amber-700 text-white',
    Icon: AlertTriangle,
  },
  primary: {
    iconWrap: 'bg-primary-50 text-primary-600',
    btn: 'bg-primary-600 hover:bg-primary-700 text-white',
    Icon: CheckCircle2,
  },
};

export default function AdminConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  tone = 'danger',
  showReasonInput = false,
  reasonLabel = 'Reason / Notes (optional)',
  reasonPlaceholder = 'Provide optional feedback or moderation note...',
  loading = false,
  onCancel,
  onConfirm,
}) {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (isOpen) setReason('');
  }, [isOpen]);

  if (!isOpen) return null;

  const meta = TONE_META[tone] || TONE_META.danger;
  const Icon = meta.Icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-fade-in w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 p-6 pb-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${meta.iconWrap}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{description}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close confirmation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {showReasonInput && (
          <div className="px-6 pb-4">
            <label className="mb-1.5 block text-xs font-bold text-slate-700">{reasonLabel}</label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={reasonPlaceholder}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => onConfirm(reason.trim())}
            className={`rounded-xl px-4 py-2 text-sm font-bold shadow-sm transition disabled:opacity-60 ${meta.btn}`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
