import {
  Ambulance,
  ArrowRight,
  Building2,
  HeartHandshake,
  Search,
  ShieldCheck,
  Store,
  Users,
} from 'lucide-react';

export default function AdminOverviewSection({ stats, loading, onNavigate }) {
  if (loading || !stats) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 7 }).map((_, idx) => (
          <div
            key={idx}
            className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
          />
        ))}
      </div>
    );
  }

  const cards = [
    {
      id: 'users',
      title: 'Platform Users',
      value: stats.users.total,
      subtitle: `${stats.users.active} active • ${stats.users.suspended} suspended • ${stats.users.banned} banned`,
      badge: stats.users.banned > 0 ? `${stats.users.banned} banned` : null,
      badgeColor: 'bg-rose-100 text-rose-700',
      icon: Users,
      iconBg: 'bg-sky-50 text-sky-600',
    },
    {
      id: 'claims',
      title: 'Ownership Claims',
      value: stats.claims.total,
      subtitle: `${stats.claims.approved} approved • ${stats.claims.rejected} rejected`,
      badge: stats.claims.pending > 0 ? `${stats.claims.pending} pending` : 'All caught up',
      badgeColor:
        stats.claims.pending > 0
          ? 'bg-amber-100 text-amber-800'
          : 'bg-emerald-100 text-emerald-700',
      icon: ShieldCheck,
      iconBg: 'bg-amber-50 text-amber-600',
    },
    {
      id: 'adoptions',
      title: 'Adoption Requests',
      value: stats.adoptions.totalRequests,
      subtitle: `${stats.adoptions.availableAnimals} pets available • ${stats.adoptions.adoptedAnimals} adopted`,
      badge:
        stats.adoptions.pendingRequests > 0
          ? `${stats.adoptions.pendingRequests} pending`
          : 'No backlog',
      badgeColor:
        stats.adoptions.pendingRequests > 0
          ? 'bg-amber-100 text-amber-800'
          : 'bg-emerald-100 text-emerald-700',
      icon: HeartHandshake,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      id: 'rescues',
      title: 'Rescue Operations',
      value: stats.rescues.total,
      subtitle: `${stats.rescues.reported} waiting • ${stats.rescues.dispatched} dispatched • ${stats.rescues.rescued} rescued`,
      badge:
        stats.rescues.activeCritical > 0
          ? `${stats.rescues.activeCritical} critical`
          : `${stats.rescues.active} active`,
      badgeColor:
        stats.rescues.activeCritical > 0
          ? 'bg-rose-100 text-rose-700'
          : stats.rescues.active > 0
          ? 'bg-amber-100 text-amber-800'
          : 'bg-slate-100 text-slate-600',
      icon: Ambulance,
      iconBg: 'bg-rose-50 text-rose-600',
    },
    {
      id: 'lost-found',
      title: 'Lost & Found Posts',
      value: stats.lostFound.total,
      subtitle: `${stats.lostFound.active} active (${stats.lostFound.lost} lost / ${stats.lostFound.found} found) • ${stats.lostFound.resolved} reunited`,
      badge: stats.lostFound.active > 0 ? `${stats.lostFound.active} active` : null,
      badgeColor: 'bg-primary-50 text-primary-700',
      icon: Search,
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      id: 'marketplace',
      title: 'Marketplace Listings',
      value: stats.marketplace.total,
      subtitle: `${stats.marketplace.active} active • ${stats.marketplace.sold} sold • ${stats.marketplace.inactive} inactive`,
      badge: stats.marketplace.active > 0 ? `${stats.marketplace.active} live` : null,
      badgeColor: 'bg-emerald-50 text-emerald-700',
      icon: Store,
      iconBg: 'bg-purple-50 text-purple-600',
    },
    {
      id: 'shelters',
      title: 'Partner Shelters',
      value: stats.shelters.total,
      subtitle: `${stats.shelters.verified} verified • ${stats.shelters.totalOccupied}/${stats.shelters.totalCapacity} capacity used`,
      badge:
        stats.shelters.pendingVerification > 0
          ? `${stats.shelters.pendingVerification} unverified`
          : 'All verified',
      badgeColor:
        stats.shelters.pendingVerification > 0
          ? 'bg-amber-100 text-amber-800'
          : 'bg-emerald-100 text-emerald-700',
      icon: Building2,
      iconBg: 'bg-teal-50 text-teal-600',
    },
  ];

  const occupancyPct =
    stats.shelters.totalCapacity > 0
      ? Math.min(
          Math.round((stats.shelters.totalOccupied / stats.shelters.totalCapacity) * 100),
          100
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* KPI Card Grid */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate(card.id)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-primary-400/60 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  {card.badge && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${card.badgeColor}`}
                    >
                      {card.badge}
                    </span>
                  )}
                </div>

                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  {card.title}
                </p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
                  {card.value}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{card.subtitle}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-primary-600">
                <span>Open Queue</span>
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </div>
            </button>
          );
        })}

        {/* Shelter Utilization Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 to-emerald-950 p-5 text-white shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              System Capacity Health
            </p>
            <p className="mt-2 text-3xl font-extrabold">{occupancyPct}%</p>
            <p className="mt-1 text-xs text-slate-300">
              {stats.shelters.totalOccupied} animals currently housed across{' '}
              {stats.shelters.totalCapacity} shelter slots
            </p>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all"
                style={{ width: `${occupancyPct}%` }}
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center text-[11px]">
            <div>
              <p className="font-bold text-white">{stats.users.volunteers}</p>
              <p className="text-slate-400">Volunteers</p>
            </div>
            <div>
              <p className="font-bold text-white">{stats.users.shelterStaff}</p>
              <p className="text-slate-400">Shelter Staff</p>
            </div>
            <div>
              <p className="font-bold text-white">{stats.users.admins}</p>
              <p className="text-slate-400">Admins</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
