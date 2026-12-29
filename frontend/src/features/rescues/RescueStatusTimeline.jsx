import { Ambulance, CheckCircle2, ClipboardCheck, Radio } from 'lucide-react';

const STAGES = [
  { id: 'reported', label: 'Reported', Icon: Radio },
  { id: 'dispatched', label: 'Dispatched', Icon: Ambulance },
  { id: 'rescued', label: 'Rescued', Icon: CheckCircle2 },
  { id: 'closed', label: 'Closed', Icon: ClipboardCheck },
];

export const SEVERITY_META = {
  critical: {
    label: 'Critical',
    badge: 'bg-rose-600 text-white',
    soft: 'bg-rose-100 text-rose-800 ring-rose-200',
    dot: 'bg-rose-500 animate-pulse',
  },
  high: {
    label: 'High Urgency',
    badge: 'bg-orange-500 text-white',
    soft: 'bg-orange-100 text-orange-800 ring-orange-200',
    dot: 'bg-orange-500',
  },
  medium: {
    label: 'Medium',
    badge: 'bg-amber-500 text-white',
    soft: 'bg-amber-100 text-amber-800 ring-amber-200',
    dot: 'bg-amber-500',
  },
  low: {
    label: 'Low',
    badge: 'bg-slate-600 text-white',
    soft: 'bg-slate-100 text-slate-700 ring-slate-200',
    dot: 'bg-slate-400',
  },
};

export const RESCUE_STATUS_META = {
  reported: { label: 'Reported', classes: 'bg-rose-100 text-rose-800 ring-rose-200' },
  dispatched: { label: 'Dispatched', classes: 'bg-amber-100 text-amber-800 ring-amber-200' },
  rescued: { label: 'Rescued', classes: 'bg-emerald-100 text-emerald-800 ring-emerald-200' },
  closed: { label: 'Closed', classes: 'bg-slate-200 text-slate-700 ring-slate-300' },
};

export default function RescueStatusTimeline({ status }) {
  const activeIdx = Math.max(
    STAGES.findIndex((s) => s.id === status),
    0
  );

  return (
    <div className="grid grid-cols-4 gap-2">
      {STAGES.map((stage, idx) => {
        const Icon = stage.Icon;
        const completed = idx <= activeIdx;
        const isCurrent = idx === activeIdx;
        return (
          <div key={stage.id} className="flex flex-col items-center text-center">
            <div className="flex w-full items-center">
              <div
                className={`h-1 flex-1 rounded-full ${
                  idx === 0
                    ? 'bg-transparent'
                    : idx <= activeIdx
                    ? 'bg-primary-500'
                    : 'bg-slate-200'
                }`}
              />
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition ${
                  isCurrent
                    ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                    : completed
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-slate-200 bg-white text-slate-400'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div
                className={`h-1 flex-1 rounded-full ${
                  idx === STAGES.length - 1
                    ? 'bg-transparent'
                    : idx < activeIdx
                    ? 'bg-primary-500'
                    : 'bg-slate-200'
                }`}
              />
            </div>
            <span
              className={`mt-1.5 text-[11px] font-bold ${
                completed ? 'text-slate-800' : 'text-slate-400'
              }`}
            >
              {stage.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
