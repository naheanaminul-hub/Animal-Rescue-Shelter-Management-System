export default function DetailPageSkeleton() {
  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center justify-between">
        <div className="h-5 w-44 animate-pulse rounded-lg bg-slate-200" />
        <div className="flex gap-2">
          <div className="h-6 w-24 animate-pulse rounded-full bg-slate-200" />
          <div className="h-6 w-24 animate-pulse rounded-full bg-slate-200" />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="h-80 w-full animate-pulse bg-slate-200" />
            <div className="space-y-5 p-6 sm:p-8">
              <div className="h-7 w-2/3 animate-pulse rounded-lg bg-slate-200" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />
                ))}
              </div>
              <div className="space-y-2.5">
                <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="h-56 animate-pulse rounded-3xl border border-slate-200 bg-white p-6" />
          <div className="h-44 animate-pulse rounded-3xl border border-slate-200 bg-white p-6" />
        </div>
      </div>
    </div>
  );
}
